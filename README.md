# Microservices Demo

A comprehensive demonstration of microservices architecture using Node.js and Express.js. This project shows how multiple services communicate via REST APIs with proper error handling, service-to-service communication, and transaction management.

## Project Structure

```
microservices-demo/
├── gateway/           # API Gateway (port 8000)
├── book-service/      # Book Service (port 8001)
├── order-service/     # Order Service (port 8002)
├── user-service/      # User Service (port 8003)
├── payment-service/   # Payment Service (port 8004)
├── frontend/          # Frontend UI
└── README.md
```

## Services

- **Gateway (Port 8000)**: Routes requests to other services, single entry point
- **Book Service (Port 8001)**: Manages book inventory and stock
- **Order Service (Port 8002)**: Handles orders, orchestrates User, Book, and Payment services
- **User Service (Port 8003)**: Manages user accounts and balances
- **Payment Service (Port 8004)**: Processes payments and refunds

## Installation

Install dependencies for each service:

```bash
# Install dependencies for Gateway
cd gateway
npm install

# Install dependencies for Book Service
cd ../book-service
npm install

# Install dependencies for Order Service
cd ../order-service
npm install

# Install dependencies for User Service
cd ../user-service
npm install

# Install dependencies for Payment Service
cd ../payment-service
npm install
```

## Running the Services

Start each service in a separate terminal (order matters!):

```bash
# Terminal 1 - Book Service
cd book-service
node index.js

# Terminal 2 - User Service
cd user-service
node index.js

# Terminal 3 - Payment Service
cd payment-service
node index.js

# Terminal 4 - Order Service
cd order-service
node index.js

# Terminal 5 - Gateway
cd gateway
node index.js
```

You should see:
- 📚 Book Service running on 8001.
- 👤 User Service running on 8003
- 💳 Payment Service running on 8004
- 🧾 Order Service running on 8002
- 🚪 Gateway running on 8000.

## Using the Frontend

Open `frontend/index.html` in your browser to access the web interface:

1. **View Books** - See all available books with prices and stock
2. **View Users** - See all users with their account balances
3. **Place Order** - Enter User ID, Book ID, and quantity to place an order
4. **View Orders** - See all completed orders with payment information
5. **View Payments** - See all payment transactions

## Example API Requests

### Books
```bash
# Get all books
GET http://localhost:8000/books

# Get book by ID
GET http://localhost:8000/books/1
```

### Users
```bash
# Get all users
GET http://localhost:8000/users

# Get user by ID
GET http://localhost:8000/users/1

# Create a new user
POST http://localhost:8000/users
Content-Type: application/json

{
  "name": "Alice Brown",
  "email": "alice@example.com",
  "balance": 300.00
}
```

### Orders
```bash
# Create an order (requires userId, bookId, quantity)
POST http://localhost:8000/orders
Content-Type: application/json

{
  "userId": 1,
  "bookId": 1,
  "quantity": 2
}

# Get all orders
GET http://localhost:8000/orders

# Get orders by user
GET http://localhost:8000/orders/user/1
```

### Payments
```bash
# Get all payments
GET http://localhost:8000/payments

# Get payments by user
GET http://localhost:8000/payments/user/1
```

## Using cURL

```bash
# Get all books
curl http://localhost:8000/books

# Get all users
curl http://localhost:8000/users

# Create an order
curl -X POST http://localhost:8000/orders \
  -H "Content-Type: application/json" \
  -d '{"userId": 1, "bookId": 1, "quantity": 2}'

# Get all orders
curl http://localhost:8000/orders

# Get all payments
curl http://localhost:8000/payments
```

## How It Works - Service Communication Flow

### Order Placement Flow:
```
1. Frontend/Client → Gateway → Order Service
2. Order Service → User Service (verify user exists)
3. Order Service → Book Service (get book details & check stock)
4. Order Service → Payment Service (process payment)
5. Payment Service → User Service (deduct balance)
6. Order Service → Book Service (deduct stock)
7. Order Service → Gateway → Client (return order confirmation)
```

### Key Features:

1. **Service-to-Service Communication**: Order Service orchestrates calls to User, Book, and Payment services
2. **Transaction Management**: If payment fails, the order is not created. If stock update fails, payment is refunded
3. **Error Handling**: Comprehensive error handling with proper HTTP status codes
4. **Request Logging**: All services log incoming requests with timestamps
5. **Data Validation**: Input validation at each service level
6. **Stock Management**: Books have stock levels that are updated with each order
7. **Balance Management**: Users have account balances that are debited for orders

## Architecture Highlights

### Gateway Pattern
- Single entry point for all client requests
- Routes requests to appropriate microservices
- Can add authentication, rate limiting, logging

### Service Independence
- Each service has its own data and logic
- Services can be deployed and scaled independently
- Failure in one service doesn't crash others

### Error Handling
- Custom error middleware in each service
- Proper HTTP status codes (400, 404, 500, etc.)
- Detailed error messages with timestamps
- 404 handlers for unknown endpoints

### Logging
- Request logging with timestamps
- Error logging with stack traces
- Helps in debugging and monitoring

## Production Considerations

This is a simplified example for learning. Production microservices would include:
- **Service Discovery** (Consul, Eureka)
- **Load Balancing** (NGINX, HAProxy)
- **Circuit Breakers** (prevent cascade failures)
- **Authentication & Authorization** (JWT, OAuth)
- **Database Integration** (PostgreSQL, MongoDB)
- **Message Queues** (RabbitMQ, Kafka for async communication)
- **Monitoring & Logging** (Prometheus, ELK Stack)
- **Containerization** (Docker, Kubernetes)
- **API Documentation** (Swagger/OpenAPI)
- **Distributed Tracing** (Jaeger, Zipkin)
