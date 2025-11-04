import express from 'express';
import axios from 'axios';
import cors from 'cors';

const app = express();
const PORT = 8000;
const BOOK_SERVICE_URL = 'http://localhost:8001';
const ORDER_SERVICE_URL = 'http://localhost:8002';
const USER_SERVICE_URL = 'http://localhost:8003';
const PAYMENT_SERVICE_URL = 'http://localhost:8004';

// Middleware
app.use(cors());
app.use(express.json());

// Error handler middleware
const errorHandler = (err, req, res, next) => {
  console.error('Gateway Error:', err.message);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    service: 'gateway',
    timestamp: new Date().toISOString()
  });
};

// Request logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] Gateway: ${req.method} ${req.url}`);
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'gateway',
    timestamp: new Date().toISOString()
  });
});

// ============ BOOK SERVICE ROUTES ============

// GET /books - Forward to Book Service
app.get('/books', async (req, res, next) => {
  try {
    const response = await axios.get(`${BOOK_SERVICE_URL}/books`);
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching books:', error.message);
    const err = new Error(error.response?.data?.error || 'Failed to fetch books');
    err.status = error.response?.status || 500;
    next(err);
  }
});

// GET /books/:id - Forward to Book Service
app.get('/books/:id', async (req, res, next) => {
  try {
    const response = await axios.get(`${BOOK_SERVICE_URL}/books/${req.params.id}`);
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching book:', error.message);
    const err = new Error(error.response?.data?.error || 'Failed to fetch book');
    err.status = error.response?.status || 500;
    next(err);
  }
});

// ============ USER SERVICE ROUTES ============

// GET /users - Forward to User Service
app.get('/users', async (req, res, next) => {
  try {
    const response = await axios.get(`${USER_SERVICE_URL}/users`);
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching users:', error.message);
    const err = new Error(error.response?.data?.error || 'Failed to fetch users');
    err.status = error.response?.status || 500;
    next(err);
  }
});

// GET /users/:id - Forward to User Service
app.get('/users/:id', async (req, res, next) => {
  try {
    const response = await axios.get(`${USER_SERVICE_URL}/users/${req.params.id}`);
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching user:', error.message);
    const err = new Error(error.response?.data?.error || 'Failed to fetch user');
    err.status = error.response?.status || 500;
    next(err);
  }
});

// POST /users - Forward to User Service
app.post('/users', async (req, res, next) => {
  try {
    const response = await axios.post(`${USER_SERVICE_URL}/users`, req.body);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Error creating user:', error.message);
    const err = new Error(error.response?.data?.error || 'Failed to create user');
    err.status = error.response?.status || 500;
    next(err);
  }
});

// ============ ORDER SERVICE ROUTES ============

// POST /orders - Forward to Order Service
app.post('/orders', async (req, res, next) => {
  try {
    const response = await axios.post(`${ORDER_SERVICE_URL}/orders`, req.body);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Error creating order:', error.message);
    const err = new Error(error.response?.data?.error || 'Failed to create order');
    err.status = error.response?.status || 500;
    next(err);
  }
});

// GET /orders - Forward to Order Service
app.get('/orders', async (req, res, next) => {
  try {
    const response = await axios.get(`${ORDER_SERVICE_URL}/orders`);
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching orders:', error.message);
    const err = new Error(error.response?.data?.error || 'Failed to fetch orders');
    err.status = error.response?.status || 500;
    next(err);
  }
});

// GET /orders/:id - Forward to Order Service
app.get('/orders/:id', async (req, res, next) => {
  try {
    const response = await axios.get(`${ORDER_SERVICE_URL}/orders/${req.params.id}`);
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching order:', error.message);
    const err = new Error(error.response?.data?.error || 'Failed to fetch order');
    err.status = error.response?.status || 500;
    next(err);
  }
});

// GET /orders/user/:userId - Forward to Order Service
app.get('/orders/user/:userId', async (req, res, next) => {
  try {
    const response = await axios.get(`${ORDER_SERVICE_URL}/orders/user/${req.params.userId}`);
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching user orders:', error.message);
    const err = new Error(error.response?.data?.error || 'Failed to fetch user orders');
    err.status = error.response?.status || 500;
    next(err);
  }
});

// ============ PAYMENT SERVICE ROUTES ============

// GET /payments - Forward to Payment Service
app.get('/payments', async (req, res, next) => {
  try {
    const response = await axios.get(`${PAYMENT_SERVICE_URL}/payments`);
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching payments:', error.message);
    const err = new Error(error.response?.data?.error || 'Failed to fetch payments');
    err.status = error.response?.status || 500;
    next(err);
  }
});

// GET /payments/user/:userId - Forward to Payment Service
app.get('/payments/user/:userId', async (req, res, next) => {
  try {
    const response = await axios.get(`${PAYMENT_SERVICE_URL}/payments/user/${req.params.userId}`);
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching user payments:', error.message);
    const err = new Error(error.response?.data?.error || 'Failed to fetch user payments');
    err.status = error.response?.status || 500;
    next(err);
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    path: req.url,
    service: 'gateway',
    timestamp: new Date().toISOString()
  });
});

// Error handler (must be last)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log('🚪 Gateway running on 8000.');
});
