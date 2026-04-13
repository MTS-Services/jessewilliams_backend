# Quick Start: Testing Stripe Payment

## Setup (One Time)

1. **Update your `.env` file** with Stripe keys:
   ```env
   STRIPE_SECRET_KEY=sk_test_51SHgzcPc4Do23EYo2xck7p154kGEkwgTYX06L2neyMZtnMGBBS1bOWNHHSc92TcaODRvT6dZTTA7vGRescaJ1JgR00CjLK1ZZu
   STRIPE_PUBLISHABLE_KEY=pk_test_51SHgzcPc4Do23EYoRK1Br9UNHmpmAmH3Mc8rHvww2xOYMf2jc4po5AOtOxtbGLO039kYskxM966AlqtBnXiT1UXp00UX7l8LoY
   STRIPE_WEBHOOK_SECRET=whsec_get_from_stripe_cli
   ```

2. **Install Stripe CLI** (for webhook testing):
   - Windows: `scoop install stripe`
   - Mac: `brew install stripe`
   - Or download: https://stripe.com/docs/stripe-cli

3. **Start your backend server**:
   ```bash
   npm run dev
   ```

4. **In another terminal, forward webhooks** (keep this running):
   ```bash
   stripe login
   stripe listen --forward-to localhost:3000/api/payments/webhook
   ```
   
   Copy the webhook secret (`whsec_...`) and add it to your `.env` file, then restart the server.

## Test Payment Flow

### Method 1: Using Postman (Recommended)

1. **Import the collection**:
   - Open Postman
   - Click "Import"
   - Select `Stripe_Payment_API.postman_collection.json`

2. **Run requests in order**:
   - `1. Auth → Login as Admin` (saves token automatically)
   - `2. Plans → Get All Plans` (saves planId automatically)
   - `3. Payments → Create Checkout Session` (returns checkout URL)
   - Copy the `sessionUrl` from response
   - Open URL in browser
   - Use test card: `4242 4242 4242 4242`, any future date, any CVC
   - Complete payment
   - `3. Payments → Verify Session` (check payment status)
   - `4. Subscriptions → Get My Subscriptions` (see your active subscription)

### Method 2: Manual cURL

1. **Login**:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@gmail.com","password":"admin12345"}'
```

Save the token from response.

2. **Create checkout session**:
```bash
curl -X POST http://localhost:3000/api/payments/create-checkout-session \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"planId":"YOUR_PLAN_ID_HERE"}'
```

3. **Open the `sessionUrl`** from response in browser and complete payment.

## Test Cards

| Card Number | Description |
|------------|-------------|
| `4242 4242 4242 4242` | Success |
| `4000 0000 0000 0002` | Declined |
| `4000 0025 0000 3155` | 3D Secure |

**Always use:**
- Expiry: Any future date (e.g., `12/28`)
- CVC: Any 3 digits (e.g., `123`)
- ZIP: Any 5 digits (e.g., `12345`)

## Verify Everything Worked

1. **Check terminal with Stripe CLI** - you should see webhook events
2. **Check orders**: `GET http://localhost:3000/api/orders` with auth token
3. **Check subscriptions**: `GET http://localhost:3000/api/subscriptions/my-subscriptions` with auth token
4. **Check Prisma Studio**: 
   ```bash
   npx prisma studio
   ```
   Look at `Order`, `Payment`, and `UserSubscription` tables

## Common Issues

### "Webhook signature verification failed"
- Make sure `STRIPE_WEBHOOK_SECRET` in `.env` matches the one from `stripe listen`
- Restart the server after updating `.env`

### "Plan not found"
- Run: `npm run prisma:seed` to create test plans

### Webhook not receiving events
- Make sure `stripe listen` is running
- Check that webhook URL is `localhost:3000/api/payments/webhook`

## What Happens Behind the Scenes

1. **Create Checkout Session**:
   - Creates Order (status: PENDING)
   - Creates Stripe checkout session
   - Returns URL for user to pay

2. **User Pays on Stripe**:
   - Stripe processes payment
   - Redirects to success/cancel URL

3. **Stripe Webhook Fires**:
   - Verifies signature
   - Creates Payment record (status: SUCCEEDED)
   - Updates Order (status: COMPLETED)
   - Creates/extends UserSubscription (status: ACTIVE)

4. **User Has Access**:
   - Can now use the purchased GPT product
   - Subscription is valid until endDate

## Next Steps

- Implement subscription status check in GPT controller
- Add email notifications on successful purchase
- Create frontend checkout page
- Test refund flow (admin only)
- Set up production webhooks with ngrok or deployed URL

## Questions?

See full documentation: `STRIPE_INTEGRATION.md`
