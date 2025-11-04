import express from 'express';

const app = express();
const PORT = 8001;

// Sample book data with id, title, and price
const books = [
  { id: 1, title: 'The Great Gatsby', price: 15.99, stock: 10 },
  { id: 2, title: 'To Kill a Mockingbird', price: 12.50, stock: 15 },
  { id: 3, title: '1984', price: 14.99, stock: 8 },
  { id: 4, title: 'Pride and Prejudice', price: 9.99, stock: 20 },
  { id: 5, title: 'The Hobbit', price: 18.75, stock: 5 }
];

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

// GET /books - Return all books
app.get('/books', (req, res, next) => {
  try {
    res.json({
      success: true,
      data: books,
      count: books.length
    });
  } catch (error) {
    next(error);
  }
});

// GET /books/:id - Return book by id or 404 if not found
app.get('/books/:id', (req, res, next) => {
  try {
    const bookId = parseInt(req.params.id);
    
    if (isNaN(bookId)) {
      const error = new Error('Invalid book ID format');
      error.status = 400;
      throw error;
    }

    const book = books.find(book => book.id === bookId);
    
    if (!book) {
      const error = new Error('Book not found');
      error.status = 404;
      throw error;
    }
    
    res.json({
      success: true,
      data: book
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /books/:id/stock - Update book stock
app.patch('/books/:id/stock', (req, res, next) => {
  try {
    const bookId = parseInt(req.params.id);
    const { quantity, operation } = req.body;

    if (isNaN(bookId)) {
      const error = new Error('Invalid book ID format');
      error.status = 400;
      throw error;
    }

    if (!quantity || isNaN(quantity)) {
      const error = new Error('Valid quantity is required');
      error.status = 400;
      throw error;
    }

    if (!['add', 'deduct'].includes(operation)) {
      const error = new Error('Operation must be "add" or "deduct"');
      error.status = 400;
      throw error;
    }

    const book = books.find(b => b.id === bookId);

    if (!book) {
      const error = new Error('Book not found');
      error.status = 404;
      throw error;
    }

    if (operation === 'deduct' && book.stock < quantity) {
      const error = new Error(`Insufficient stock. Available: ${book.stock}, Required: ${quantity}`);
      error.status = 400;
      throw error;
    }

    book.stock = operation === 'add' ? book.stock + quantity : book.stock - quantity;

    res.json({
      success: true,
      data: book,
      message: `Stock ${operation}ed successfully`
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
  console.log('📚 Book Service running on 8001.');
});
