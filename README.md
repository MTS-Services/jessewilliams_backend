# Custom GPT Marketplace Backend

Backend API for selling Custom GPT tools with subscription-based access.

## Features

- User authentication & authorization
- GPT product management
- Subscription plans (monthly/annual)
- Stripe payment integration
- User dashboard & admin panel
- API access management
- Order tracking

## Tech Stack

- **Node.js** with Express.js
- **Prisma ORM** with PostgreSQL
- **JWT** for authentication
- **Stripe** for payments
- **OpenAI API** integration

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your actual credentials
```

3. Set up database:
```bash
npm run prisma:migrate
npm run prisma:generate
```

4. Seed initial data (optional):
```bash
npm run prisma:seed
```

5. Start development server:
```bash
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/update-profile` - Update profile

### GPT Products
- `GET /api/gpts` - Get all GPTs
- `GET /api/gpts/:id` - Get single GPT
- `POST /api/gpts` - Create GPT (Admin)
- `PUT /api/gpts/:id` - Update GPT (Admin)
- `DELETE /api/gpts/:id` - Delete GPT (Admin)

### Subscriptions
- `GET /api/subscriptions` - Get all plans
- `POST /api/subscriptions/subscribe` - Subscribe to plan
- `GET /api/subscriptions/my-subscription` - Get user subscription
- `POST /api/subscriptions/cancel` - Cancel subscription

### Orders
- `POST /api/orders/create` - Create order
- `GET /api/orders` - Get user orders
- `GET /api/orders/:id` - Get order details

### Admin
- `GET /api/admin/users` - Get all users
- `GET /api/admin/orders` - Get all orders
- `GET /api/admin/stats` - Get dashboard stats

## Project Structure

```
src/
├── config/          # Configuration files
├── controllers/     # Request handlers
├── middleware/      # Custom middleware
├── routes/          # API routes
├── services/        # Business logic
├── utils/           # Helper functions
└── server.js        # Entry point
```

## License

ISC
