import express from 'express';

const app = express();
const PORT = 8003;

// In-memory storage for users
let users = [
  {
    id: 1,
    name: 'John Doe',
    email: 'john@example.com',
    balance: 500.00,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 2,
    name: 'Jane Smith',
    email: 'jane@example.com',
    balance: 750.50,
    createdAt: '2024-01-02T00:00:00Z'
  },
  {
    id: 3,
    name: 'Bob Johnson',
    email: 'bob@example.com',
    balance: 1000.00,
    createdAt: '2024-01-03T00:00:00Z'
  }
];

let nextUserId = 4;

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

// GET /users - Get all users
app.get('/users', (req, res, next) => {
  try {
    res.json({
      success: true,
      data: users,
      count: users.length
    });
  } catch (error) {
    next(error);
  }
});

// GET /users/:id - Get user by ID
app.get('/users/:id', (req, res, next) => {
  try {
    const userId = parseInt(req.params.id);
    
    if (isNaN(userId)) {
      const error = new Error('Invalid user ID format');
      error.status = 400;
      throw error;
    }

    const user = users.find(u => u.id === userId);

    if (!user) {
      const error = new Error('User not found');
      error.status = 404;
      throw error;
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
});

// POST /users - Create a new user
app.post('/users', (req, res, next) => {
  try {
    const { name, email, balance } = req.body;

    // Validation
    if (!name || !email) {
      const error = new Error('Name and email are required');
      error.status = 400;
      throw error;
    }

    // Check if email already exists
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      const error = new Error('User with this email already exists');
      error.status = 409;
      throw error;
    }

    const newUser = {
      id: nextUserId++,
      name,
      email,
      balance: balance || 0,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);

    res.status(201).json({
      success: true,
      data: newUser,
      message: 'User created successfully'
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /users/:id/balance - Update user balance
app.patch('/users/:id/balance', (req, res, next) => {
  try {
    const userId = parseInt(req.params.id);
    const { amount, operation } = req.body;

    if (isNaN(userId)) {
      const error = new Error('Invalid user ID format');
      error.status = 400;
      throw error;
    }

    if (!amount || isNaN(amount)) {
      const error = new Error('Valid amount is required');
      error.status = 400;
      throw error;
    }

    if (!['add', 'deduct'].includes(operation)) {
      const error = new Error('Operation must be "add" or "deduct"');
      error.status = 400;
      throw error;
    }

    const userIndex = users.findIndex(u => u.id === userId);

    if (userIndex === -1) {
      const error = new Error('User not found');
      error.status = 404;
      throw error;
    }

    const user = users[userIndex];

    if (operation === 'deduct' && user.balance < amount) {
      const error = new Error('Insufficient balance');
      error.status = 400;
      throw error;
    }

    users[userIndex].balance = operation === 'add' 
      ? user.balance + amount 
      : user.balance - amount;

    res.json({
      success: true,
      data: users[userIndex],
      message: `Balance ${operation}ed successfully`
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /users/:id - Delete user
app.delete('/users/:id', (req, res, next) => {
  try {
    const userId = parseInt(req.params.id);

    if (isNaN(userId)) {
      const error = new Error('Invalid user ID format');
      error.status = 400;
      throw error;
    }

    const userIndex = users.findIndex(u => u.id === userId);

    if (userIndex === -1) {
      const error = new Error('User not found');
      error.status = 404;
      throw error;
    }

    const deletedUser = users.splice(userIndex, 1)[0];

    res.json({
      success: true,
      data: deletedUser,
      message: 'User deleted successfully'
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
  console.log('👤 User Service running on 8003');
});
