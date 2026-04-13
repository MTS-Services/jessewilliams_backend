# Stripe Payment Integration Guide

## Overview
This project uses Stripe for secure payment processing with webhook support for real-time payment events.

## Architecture

### Flow Diagram
```
User → Frontend → Backend API → Stripe Checkout → Payment Success → Webhook → Update Database
```

### Components

1. **Stripe Service** (`src/services/stripe.service.js`)
   - Creates Stripe checkout sessions
   - Handles webhook events
   - Manages refunds

2. **Payment Controller** (`src/controllers/payment.controller.js`)
   - Handles API requests for payments
   - Processes webhook callbacks

3. **Payment Routes** (`src/routes/payment.routes.js`)
   - `/api/payments/create-checkout-session` - Create payment session
   - `/api/payments/webhook` - Handle Stripe webhooks
   - `/api/payments/verify-session/:sessionId` - Verify payment status
   - `/api/payments/history` - Get payment history

## Environment Variables

Add these to your `.env` file:

```env
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_51SHgzcPc4Do23EYo2xck7p154kGEkwgTYX06L2neyMZtnMGBBS1bOWNHHSc92TcaODRvT6dZTTA7vGRescaJ1JgR00CjLK1ZZu
STRIPE_PUBLISHABLE_KEY=pk_test_51SHgzcPc4Do23EYoRK1Br9UNHmpmAmH3Mc8rHvww2xOYMf2jc4po5AOtOxtbGLO039kYskxM966AlqtBnXiT1UXp00UX7l8LoY
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here

# Frontend URL for redirects
FRONTEND_URL=http://localhost:3000
```

## How Payment Works

### Step 1: User Initiates Purchase

**Frontend Request:**
```javascript
// User clicks "Buy Now" button
const response = await fetch('http://localhost:3000/api/payments/create-checkout-session', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_JWT_TOKEN'
  },
  body: JSON.stringify({
    planId: 'plan-uuid-here',
    successUrl: 'http://localhost:3000/payment/success?session_id={CHECKOUT_SESSION_ID}',
    cancelUrl: 'http://localhost:3000/payment/cancel'
  })
});

const data = await response.json();
// Redirect user to Stripe Checkout
window.location.href = data.data.sessionUrl;
```

**Backend Process:**
1. Validates user is authenticated
2. Fetches subscription plan details
3. Creates an Order in database (status: PENDING)
4. Creates Stripe Checkout Session
5. Returns session URL to frontend

### Step 2: User Completes Payment on Stripe

User is redirected to Stripe's secure checkout page where they:
- Enter card details
- Complete payment
- Redirected back to success/cancel URL

### Step 3: Stripe Webhook Notifies Backend

When payment succeeds, Stripe sends webhook event to:
```
POST http://your-domain.com/api/payments/webhook
```

**Webhook Handler Process:**
1. Verifies webhook signature (security)
2. Processes event based on type:
   - `checkout.session.completed` → Payment successful
   - `payment_intent.succeeded` → Update payment record
   - `payment_intent.payment_failed` → Mark payment as failed
   - `charge.refunded` → Process refund

3. For successful payment:
   - Creates Payment record (status: SUCCEEDED)
   - Updates Order status to COMPLETED
   - Creates/extends UserSubscription
   - Activates user's access to GPT product

### Step 4: User Can Access Purchased GPT

User now has active subscription and can use the GPT features.

## Testing with Postman

### 1. Login as Admin (or User)

**Request:**
```
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "admin@gmail.com",
  "password": "admin12345"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Save the token** - you'll need it for next requests.

### 2. Get Available Plans

**Request:**
```
GET http://localhost:3000/api/subscriptions/plans
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "plan-uuid-1",
      "name": "Deal Hunter Monthly",
      "price": "49.99",
      "duration": "MONTHLY",
      ...
    }
  ]
}
```

**Save a planId** for the next step.

### 3. Create Checkout Session

**Request:**
```
POST http://localhost:3000/api/payments/create-checkout-session
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "planId": "YOUR_PLAN_ID_HERE"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Checkout session created successfully",
  "data": {
    "sessionId": "cs_test_...",
    "sessionUrl": "https://checkout.stripe.com/c/pay/cs_test_...",
    "order": {
      "id": "order-uuid",
      "orderNumber": "ORD-2025-00001",
      "total": "49.99"
    }
  }
}
```

**Copy the `sessionUrl`** and open it in your browser to complete payment.

### 4. Test Payment with Stripe Test Cards

Use these test card numbers on Stripe Checkout:

**Successful Payment:**
- Card: `4242 4242 4242 4242`
- Expiry: Any future date (e.g., 12/25)
- CVC: Any 3 digits (e.g., 123)
- ZIP: Any 5 digits (e.g., 12345)

**Payment Declined:**
- Card: `4000 0000 0000 0002`

**3D Secure Required:**
- Card: `4000 0025 0000 3155`

### 5. Verify Payment Success

After completing payment on Stripe, verify with:

**Request:**
```
GET http://localhost:3000/api/payments/verify-session/YOUR_SESSION_ID
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response:**
```json
{
  "success": true,
  "data": {
    "session": {
      "id": "cs_test_...",
      "status": "paid",
      "customerEmail": "admin@gmail.com",
      "amountTotal": 49.99
    },
    "order": {
      "id": "order-uuid",
      "status": "COMPLETED",
      "payments": [...]
    }
  }
}
```

### 6. Check Payment History

**Request:**
```
GET http://localhost:3000/api/payments/history
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response:**
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "id": "payment-uuid",
      "amount": "49.99",
      "status": "SUCCEEDED",
      "createdAt": "2025-12-20T...",
      "order": { ... }
    }
  ]
}
```

### 7. Check User Subscriptions

**Request:**
```
GET http://localhost:3000/api/subscriptions/my-subscriptions
Authorization: Bearer YOUR_JWT_TOKEN
```

This should show your active subscription.

## Webhook Testing (Local Development)

### Option 1: Stripe CLI (Recommended)

1. **Install Stripe CLI**
   ```bash
   # Windows (using Scoop)
   scoop install stripe
   
   # Or download from: https://stripe.com/docs/stripe-cli
   ```

2. **Login to Stripe**
   ```bash
   stripe login
   ```

3. **Forward webhooks to local server**
   ```bash
   stripe listen --forward-to localhost:3000/api/payments/webhook
   ```

4. **Copy the webhook signing secret**
   The CLI will display: `whsec_...`
   Add it to your `.env`:
   ```env
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```

5. **Test webhook**
   In another terminal:
   ```bash
   stripe trigger checkout.session.completed
   ```

### Option 2: ngrok (For Production-like Testing)

1. **Install ngrok**
   Download from: https://ngrok.com/download

2. **Start your backend server**
   ```bash
   npm run dev
   ```

3. **Start ngrok**
   ```bash
   ngrok http 3000
   ```

4. **Copy the HTTPS URL** (e.g., `https://abc123.ngrok.io`)

5. **Configure Stripe Webhook**
   - Go to: https://dashboard.stripe.com/test/webhooks
   - Click "Add endpoint"
   - Endpoint URL: `https://abc123.ngrok.io/api/payments/webhook`
   - Select events:
     - `checkout.session.completed`
     - `payment_intent.succeeded`
     - `payment_intent.payment_failed`
     - `charge.refunded`
   - Copy the webhook signing secret to `.env`

## Database Schema

### Order Model
```prisma
model Order {
  id           String      @id @default(uuid())
  orderNumber  String      @unique
  status       OrderStatus @default(PENDING) // PENDING, COMPLETED, FAILED, REFUNDED
  subtotal     Decimal
  tax          Decimal
  total        Decimal
  planDetails  Json        // Snapshot of plan
  userId       String
  payments     Payment[]
}
```

### Payment Model
```prisma
model Payment {
  id                    String        @id
  amount                Decimal
  status                PaymentStatus // PENDING, SUCCEEDED, FAILED, REFUNDED
  paymentMethod         String
  stripePaymentIntentId String?       @unique
  stripeChargeId        String?
  metadata              Json?
  orderId               String
}
```

### UserSubscription Model
```prisma
model UserSubscription {
  id                   String             @id
  status               SubscriptionStatus // ACTIVE, CANCELLED, EXPIRED, TRIAL
  startDate            DateTime
  endDate              DateTime?
  stripeSubscriptionId String?
  userId               String
  planId               String
}
```

## Error Handling

### Common Errors

1. **"Plan not found"**
   - Ensure planId exists in database
   - Run `npm run prisma:seed` to seed plans

2. **"Webhook signature verification failed"**
   - Ensure `STRIPE_WEBHOOK_SECRET` is set correctly
   - Use Stripe CLI or ngrok for local testing

3. **"No such checkout session"**
   - Session ID is invalid or expired
   - Sessions expire after 24 hours

## Security Best Practices

1. **Always verify webhook signatures** ✅
   - Prevents fake webhook requests

2. **Use HTTPS in production** ✅
   - Required for webhooks

3. **Never expose secret keys** ✅
   - Keep in `.env` file
   - Add `.env` to `.gitignore`

4. **Validate user authentication** ✅
   - All payment routes require JWT token (except webhook)

5. **Store minimal card data** ✅
   - Never store card numbers
   - Stripe handles all PCI compliance

## Production Checklist

- [ ] Replace test keys with live keys
- [ ] Configure production webhook endpoint
- [ ] Set up proper error monitoring (Sentry, etc.)
- [ ] Enable Stripe Radar for fraud prevention
- [ ] Set up email notifications for successful payments
- [ ] Configure proper tax rates
- [ ] Test refund flow
- [ ] Document subscription cancellation process

## Support

For Stripe-specific issues:
- Stripe Docs: https://stripe.com/docs
- Stripe Support: https://support.stripe.com

For project issues:
- Check server logs
- Verify database records
- Test with Stripe test cards
