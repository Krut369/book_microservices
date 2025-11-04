import express from 'express';
import axios from 'axios';

const app = express();
const PORT = 8004;
const USER_SERVICE_URL = 'http://localhost:8003';

// In-memory storage for payments
let payments = [];
let nextPaymentId = 1;

// Middleware
app.use(express.json());

// Error handler middleware
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    timestamp: new Date().toISOString()
  });
};

// Request logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// POST /payments/process - Process a payment
app.post('/payments/process', async (req, res, next) => {
  try {
    const { userId, amount, orderId, description } = req.body;

    // Validation
    if (!userId || !amount || !orderId) {
      const error = new Error('userId, amount, and orderId are required');
      error.status = 400;
      throw error;
    }

    if (amount <= 0) {
      const error = new Error('Amount must be greater than 0');
      error.status = 400;
      throw error;
    }

    // Verify user exists and has sufficient balance
    let user;
    try {
      const userResponse = await axios.get(`${USER_SERVICE_URL}/users/${userId}`);
      user = userResponse.data.data;
    } catch (error) {
      if (error.response?.status === 404) {
        const err = new Error('User not found');
        err.status = 404;
        throw err;
      }
      throw new Error('Failed to verify user: ' + error.message);
    }

    // Check balance
    if (user.balance < amount) {
      const error = new Error(`Insufficient balance. Available: $${user.balance.toFixed(2)}, Required: $${amount.toFixed(2)}`);
      error.status = 400;
      throw error;
    }

    // Deduct balance from user
    try {
      await axios.patch(`${USER_SERVICE_URL}/users/${userId}/balance`, {
        amount: amount,
        operation: 'deduct'
      });
    } catch (error) {
      throw new Error('Failed to process payment: ' + error.message);
    }

    // Create payment record
    const payment = {
      id: nextPaymentId++,
      userId,
      orderId,
      amount,
      description: description || 'Order payment',
      status: 'completed',
      timestamp: new Date().toISOString()
    };

    payments.push(payment);

    res.status(201).json({
      success: true,
      data: payment,
      message: 'Payment processed successfully'
    });
  } catch (error) {
    next(error);
  }
});

// POST /payments/refund - Refund a payment
app.post('/payments/refund', async (req, res, next) => {
  try {
    const { paymentId } = req.body;

    if (!paymentId) {
      const error = new Error('paymentId is required');
      error.status = 400;
      throw error;
    }

    const payment = payments.find(p => p.id === paymentId);

    if (!payment) {
      const error = new Error('Payment not found');
      error.status = 404;
      throw error;
    }

    if (payment.status === 'refunded') {
      const error = new Error('Payment already refunded');
      error.status = 400;
      throw error;
    }

    // Add balance back to user
    try {
      await axios.patch(`${USER_SERVICE_URL}/users/${payment.userId}/balance`, {
        amount: payment.amount,
        operation: 'add'
      });
    } catch (error) {
      throw new Error('Failed to process refund: ' + error.message);
    }

    // Update payment status
    payment.status = 'refunded';
    payment.refundedAt = new Date().toISOString();

    res.json({
      success: true,
      data: payment,
      message: 'Payment refunded successfully'
    });
  } catch (error) {
    next(error);
  }
});

// GET /payments - Get all payments
app.get('/payments', (req, res, next) => {
  try {
    res.json({
      success: true,
      data: payments,
      count: payments.length
    });
  } catch (error) {
    next(error);
  }
});

// GET /payments/:id - Get payment by ID
app.get('/payments/:id', (req, res, next) => {
  try {
    const paymentId = parseInt(req.params.id);

    if (isNaN(paymentId)) {
      const error = new Error('Invalid payment ID format');
      error.status = 400;
      throw error;
    }

    const payment = payments.find(p => p.id === paymentId);

    if (!payment) {
      const error = new Error('Payment not found');
      error.status = 404;
      throw error;
    }

    res.json({
      success: true,
      data: payment
    });
  } catch (error) {
    next(error);
  }
});

// GET /payments/user/:userId - Get payments by user
app.get('/payments/user/:userId', (req, res, next) => {
  try {
    const userId = parseInt(req.params.userId);

    if (isNaN(userId)) {
      const error = new Error('Invalid user ID format');
      error.status = 400;
      throw error;
    }

    const userPayments = payments.filter(p => p.userId === userId);

    res.json({
      success: true,
      data: userPayments,
      count: userPayments.length
    });
  } catch (error) {
    next(error);
  }
});

// GET /payments/order/:orderId - Get payment by order
app.get('/payments/order/:orderId', (req, res, next) => {
  try {
    const orderId = parseInt(req.params.orderId);

    if (isNaN(orderId)) {
      const error = new Error('Invalid order ID format');
      error.status = 400;
      throw error;
    }

    const payment = payments.find(p => p.orderId === orderId);

    if (!payment) {
      const error = new Error('Payment not found for this order');
      error.status = 404;
      throw error;
    }

    res.json({
      success: true,
      data: payment
    });
  } catch (error) {
    next(error);
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    path: req.url,
    timestamp: new Date().toISOString()
  });
});

// Error handler (must be last)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log('💳 Payment Service running on 8004');
});
