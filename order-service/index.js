import express from 'express';
import axios from 'axios';

const app = express();
const PORT = 8002;
const BOOK_SERVICE_URL = 'http://localhost:8001';
const USER_SERVICE_URL = 'http://localhost:8003';
const PAYMENT_SERVICE_URL = 'http://localhost:8004';

// In-memory storage for orders
let orders = [];
let nextOrderId = 1;

// Middleware to parse JSON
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

// POST /orders - Create a new order (with payment)
app.post('/orders', async (req, res, next) => {
  try {
    const { bookId, quantity, userId } = req.body;

    // Validate request
    if (!bookId || !quantity || quantity <= 0) {
      const error = new Error('bookId and a positive quantity are required');
      error.status = 400;
      throw error;
    }

    if (!userId) {
      const error = new Error('userId is required');
      error.status = 400;
      throw error;
    }

    // Fetch book details from Book Service
    let book;
    try {
      const bookResponse = await axios.get(`${BOOK_SERVICE_URL}/books/${bookId}`);
      book = bookResponse.data.data || bookResponse.data;
    } catch (error) {
      if (error.response?.status === 404) {
        const err = new Error('Book not found');
        err.status = 404;
        throw err;
      }
      throw new Error('Failed to fetch book details: ' + error.message);
    }

    // Check stock availability
    if (book.stock < quantity) {
      const error = new Error(`Insufficient stock. Available: ${book.stock}, Requested: ${quantity}`);
      error.status = 400;
      throw error;
    }

    // Verify user exists
    try {
      await axios.get(`${USER_SERVICE_URL}/users/${userId}`);
    } catch (error) {
      if (error.response?.status === 404) {
        const err = new Error('User not found');
        err.status = 404;
        throw err;
      }
      throw new Error('Failed to verify user: ' + error.message);
    }

    // Calculate total
    const total = book.price * quantity;

    // Process payment
    let payment;
    try {
      const paymentResponse = await axios.post(`${PAYMENT_SERVICE_URL}/payments/process`, {
        userId,
        amount: total,
        orderId: nextOrderId,
        description: `Order for ${book.title} (x${quantity})`
      });
      payment = paymentResponse.data.data;
    } catch (error) {
      const errorMsg = error.response?.data?.error || error.message;
      throw new Error('Payment failed: ' + errorMsg);
    }

    // Deduct stock from book
    try {
      await axios.patch(`${BOOK_SERVICE_URL}/books/${bookId}/stock`, {
        quantity,
        operation: 'deduct'
      });
    } catch (error) {
      // Refund payment if stock update fails
      await axios.post(`${PAYMENT_SERVICE_URL}/payments/refund`, {
        paymentId: payment.id
      });
      throw new Error('Failed to update stock: ' + error.message);
    }

    // Create order
    const order = {
      id: nextOrderId++,
      userId,
      bookId,
      bookTitle: book.title,
      quantity,
      pricePerUnit: book.price,
      total,
      paymentId: payment.id,
      status: 'completed',
      timestamp: new Date().toISOString()
    };

    // Store order
    orders.push(order);

    // Return created order
    res.status(201).json({
      success: true,
      data: order,
      message: 'Order placed successfully'
    });
  } catch (error) {
    next(error);
  }
});

// GET /orders - Get all orders
app.get('/orders', (req, res, next) => {
  try {
    res.json({
      success: true,
      data: orders,
      count: orders.length
    });
  } catch (error) {
    next(error);
  }
});

// GET /orders/:id - Get order by ID
app.get('/orders/:id', (req, res, next) => {
  try {
    const orderId = parseInt(req.params.id);

    if (isNaN(orderId)) {
      const error = new Error('Invalid order ID format');
      error.status = 400;
      throw error;
    }

    const order = orders.find(o => o.id === orderId);

    if (!order) {
      const error = new Error('Order not found');
      error.status = 404;
      throw error;
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    next(error);
  }
});

// GET /orders/user/:userId - Get orders by user
app.get('/orders/user/:userId', (req, res, next) => {
  try {
    const userId = parseInt(req.params.userId);

    if (isNaN(userId)) {
      const error = new Error('Invalid user ID format');
      error.status = 400;
      throw error;
    }

    const userOrders = orders.filter(o => o.userId === userId);

    res.json({
      success: true,
      data: userOrders,
      count: userOrders.length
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
  console.log('🧾 Order Service running on 8002');
});
