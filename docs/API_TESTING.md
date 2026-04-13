# API Testing Guide - Auth Routes

Base URL: `http://localhost:3000`

## 1. Register User

**Endpoint:** `POST /api/auth/register`

**Body (JSON):**
```json
{
  "email": "test@example.com",
  "password": "yourpassword",
  "fullName": "John Doe"
}
```

**Note:** Password can be any value (no strict requirements)

**Expected Response:**
```json
{
  "success": true,
  "message": "Registration successful! Please check your email for OTP verification.",
  "data": {
    "user": {
      "id": "uuid",
      "email": "test@example.com",
      "fullName": "John Doe",
      "role": "USER",
      "emailVerified": false,
      "createdAt": "2025-12-14T..."
    }
  }
}
```

---

## 2. Verify OTP

**Endpoint:** `POST /api/auth/verify-otp`

**Body (JSON):**
```json
{
  "email": "test@example.com",
  "otp": "123456"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Email verified successfully!",
  "data": {
    "user": {
      "id": "uuid",
      "email": "test@example.com",
      "fullName": "John Doe",
      "role": "USER",
      "emailVerified": true
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Note:** Save the `token` from this response for authenticated requests.

---

## 3. Resend OTP

**Endpoint:** `POST /api/auth/resend-otp`

**Body (JSON):**
```json
{
  "email": "test@example.com"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "OTP sent successfully! Please check your email."
}
```

---

## 4. Login

**Endpoint:** `POST /api/auth/login`

**Body (JSON):**
```json
{yourpassword
  "email": "test@example.com",
  "password": "Password123!"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
      "email": "test@example.com",
      "fullName": "John Doe",
      "role": "USER",
      "isActive": true,
      "emailVerified": true,
      "createdAt": "2025-12-14T...",
      "updatedAt": "2025-12-14T..."
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

## 5. Get Current User (Protected)

**Endpoint:** `GET /api/auth/me`

**Headers:**
```
Authorization: Bearer YOUR_TOKEN_HERE
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "test@example.com",
    "fullName": "John Doe",
    "role": "USER",
    "isActive": true,
    "emailVerified": true,
    "createdAt": "2025-12-14T...",
    "updatedAt": "2025-12-14T..."
  }
}
```

---

## 6. Update Profile (Protected)

**Endpoint:** `PUT /api/auth/update-profile`

**Headers:**
```
Authorization: Bearer YOUR_TOKEN_HERE
```

**Body (JSON):**
```json
{
  "fullName": "John Smith"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "id": "uuid",
    "email": "test@example.com",
    "fullName": "John Smith",
    "role": "USER",
    "updatedAt": "2025-12-14T..."
  }
}
```

---

## 7. Change Password (Protected)

**Endpoint:** `PUT /api/auth/change-password`

**Headers:**
```
Authorization: Bearer YOUR_TOKEN_HERE
```

**Body (JSON):**
```json
{
  "currentPassword": "yourpassword",
  "newPassword": "newpassword"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

---

## Testing Flow

### Complete Registration & Login Flow:

1. **Register** → Get user created (unverified)
2. **Check Email** → Get 6-digit OTP
3. **Verify OTP** → Get access token
4. **Use Token** → Access protected routes

### Alternative: Login with Existing User:

1. **Login** → Get access token (if email already verified)
2. **Use Token** → Access protected routes

---

## Postman Setup

### Setting up Authorization Header:

1. After getting token from login/verify-otp
2. Go to **Headers** tab in Postman
3. Add header:
   - **Key:** `Authorization`
   - **Value:** `Bearer YOUR_TOKEN_HERE`

### Or use Postman's Authorization Tab:

1. Select **Authorization** tab
2. **Type:** Bearer Token
3. **Token:** Paste your token (without "Bearer" prefix)

---

## cURL Commands

### 1. Register:
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "yourpassword",
    "fullName": "John Doe"
  }'
```

### 2. Verify OTP:
```bash
curl -X POST http://localhost:3000/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "otp": "123456"
  }'
```

### 3. Resend OTP:
```bash
curl -X POST http://localhost:3000/api/auth/resend-otp \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com"
  }'
```

### 4. Login:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "yourpassword"
  }'
```

### 5. Get Me:
```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 6. Update Profile:
```bash
curl -X PUT http://localhost:3000/api/auth/update-profile \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "fullName": "John Smith"
  }'
```

### 7. Change Password:
```bash
curl -X PUT http://localhost:3000/api/auth/change-password \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "currentPassword": "yourpassword",
    "newPassword": "newpassword"
  }'
```

---

## Common Error Responses

### 400 Bad Request:
```json
{
  "success": false,
  "message": "Please provide email and password"
}
```

### 401 Unauthorized:
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

### 403 Forbidden:
```json
{
  "success": false,
  "message": "Account is deactivated"
}
```

### OTP Expired:
```json
{
  "success": false,
  "message": "OTP has expired"
}
```

### Invalid OTP:
```json
{
  "success": false,
  "message": "Invalid OTP"
}
```

---

## Notes

- OTP is valid for **10 minutes**
- Access token is valid for **15 days**
- Email verification is **required** before login
- Check your email inbox for OTP after registration
- If OTP not received, use resend-otp endpoint

---
---

# 💳 Stripe Payment Testing Guide

Complete guide for testing Stripe payment integration.

## Prerequisites

- ✅ Server running: `npm run dev`
- ✅ Database seeded: `npm run prisma:seed`
- ✅ Stripe CLI: `stripe listen --forward-to localhost:3000/api/payments/webhook`

---

## Payment Flow Testing

### 1. Get Subscription Plans

**Endpoint:** `GET /api/subscriptions/plans`

**No authentication required**

**Expected Response:**
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "id": "plan-uuid-here",
      "name": "Deal Hunter Monthly",
      "description": "Access to Deal Hunter GPT with monthly billing",
      "price": "49.99",
      "duration": "MONTHLY",
      "features": [...],
      "gptProduct": {
        "name": "Deal Hunter GPT",
        "slug": "deal-hunter"
      }
    }
  ]
}
```

**⭐ Save a `planId` for next step**

---

### 2. Create Checkout Session

**Endpoint:** `POST /api/payments/create-checkout-session`

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "planId": "YOUR_PLAN_ID_HERE"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Checkout session created successfully",
  "data": {
    "sessionId": "cs_test_a1B2c3...",
    "sessionUrl": "https://checkout.stripe.com/c/pay/cs_test_...",
    "order": {
      "id": "order-uuid",
      "orderNumber": "ORD-2025-00001",
      "total": "49.99"
    }
  }
}
```

**⭐ What happens:**
1. Creates Order in database (status: PENDING)
2. Creates Stripe checkout session
3. Returns checkout URL

**⭐ Next:** Copy `sessionUrl` and open in browser

---

### 3. Complete Payment

1. Open the `sessionUrl` in browser
2. Enter test card:
   - **Card:** `4242 4242 4242 4242`
   - **Expiry:** `12/28`
   - **CVC:** `123`
   - **ZIP:** `12345`
3. Click "Pay"

**⭐ Stripe processes payment and triggers webhook**

---

### 4. Verify Payment

**Endpoint:** `GET /api/payments/verify-session/:sessionId`

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Example:**
```
GET /api/payments/verify-session/cs_test_a1B2c3...
```

**Expected Response:**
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
      "orderNumber": "ORD-2025-00001",
      "status": "COMPLETED",
      "payments": [
        {
          "status": "SUCCEEDED",
          "amount": "49.99"
        }
      ]
    }
  }
}
```

**✅ Order status: COMPLETED**
**✅ Payment status: SUCCEEDED**

---

### 5. Check Subscriptions

**Endpoint:** `GET /api/subscriptions/my-subscriptions`

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Expected Response:**
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "id": "subscription-uuid",
      "status": "ACTIVE",
      "startDate": "2025-12-20T10:00:00.000Z",
      "endDate": "2026-01-20T10:00:00.000Z",
      "requestsUsed": 0,
      "plan": {
        "name": "Deal Hunter Monthly",
        "price": "49.99",
        "maxRequests": 1000
      }
    }
  ]
}
```

**✅ Subscription status: ACTIVE**
**✅ End date: +1 month from start**

---

### 6. Payment History

**Endpoint:** `GET /api/payments/history`

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Expected Response:**
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "id": "payment-uuid",
      "amount": "49.99",
      "status": "SUCCEEDED",
      "paymentMethod": "stripe",
      "createdAt": "2025-12-20T...",
      "order": {
        "orderNumber": "ORD-2025-00001",
        "planDetails": {
          "planName": "Deal Hunter Monthly"
        }
      }
    }
  ]
}
```

---

## Test Cards

| Card Number | Result |
|------------|---------|
| `4242 4242 4242 4242` | ✅ Success |
| `4000 0000 0000 0002` | ❌ Declined |
| `4000 0025 0000 3155` | 🔐 3D Secure |

**Always use:**
- Expiry: Any future date (e.g., `12/28`)
- CVC: Any 3 digits (e.g., `123`)
- ZIP: Any 5 digits (e.g., `12345`)

---

## Admin Endpoints

### Refund Payment

**Endpoint:** `POST /api/payments/refund`

**Requires:** Admin role

**Headers:**
```
Authorization: Bearer ADMIN_JWT_TOKEN
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "paymentId": "payment-uuid-here",
  "amount": 49.99
}
```

**Note:** Omit `amount` for full refund

**Expected Response:**
```json
{
  "success": true,
  "message": "Refund processed successfully",
  "data": {
    "refundId": "re_...",
    "amount": 49.99,
    "status": "succeeded"
  }
}
```

---

## Error Scenarios

### Invalid Plan ID

**Request:**
```json
{
  "planId": "invalid-uuid"
}
```

**Response:**
```json
{
  "success": false,
  "message": "Subscription plan not found"
}
```

---

### Missing Authentication

**Response:**
```json
{
  "success": false,
  "message": "No token provided"
}
```

---

### Plan Not Active

**Response:**
```json
{
  "success": false,
  "message": "This plan is not currently available"
}
```

---

## Webhook Testing

### View Webhook Events

In terminal with `stripe listen`:

```
→ Ready! Your webhook signing secret is whsec_...
  2025-12-20 10:30:45   --> checkout.session.completed [evt_...]
  2025-12-20 10:30:45   <-- [200] POST http://localhost:3000/api/payments/webhook
```

### Manually Trigger Webhook

```bash
stripe trigger checkout.session.completed
```

### Common Webhook Events

- `checkout.session.completed` - Payment successful
- `payment_intent.succeeded` - Payment processed
- `payment_intent.payment_failed` - Payment failed
- `charge.refunded` - Refund processed

---

## Postman Collection

Import `Stripe_Payment_API.postman_collection.json` for automated testing:

1. Open Postman
2. Click "Import"
3. Select the JSON file
4. Collection includes:
   - Auto-saves tokens
   - Auto-saves planId
   - Auto-saves sessionId
   - All payment endpoints

---

## Testing Checklist

- [ ] Login successful
- [ ] Get plans successful
- [ ] Create checkout session
- [ ] Open checkout URL
- [ ] Complete payment with test card
- [ ] Webhook received (check terminal)
- [ ] Order status COMPLETED
- [ ] Payment status SUCCEEDED
- [ ] Subscription ACTIVE
- [ ] Payment in history
- [ ] Verify session works
- [ ] Declined card fails properly
- [ ] Invalid plan shows error

---

## Troubleshooting

### Webhook Signature Failed

**Solution:**
1. Check `stripe listen` is running
2. Copy webhook secret: `whsec_...`
3. Add to `.env`: `STRIPE_WEBHOOK_SECRET=whsec_...`
4. Restart server

### Order Stuck in PENDING

**Solution:**
1. Check webhook was received
2. Check server logs
3. Manually trigger: `stripe trigger checkout.session.completed`

### "Plan not found"

**Solution:**
```bash
npm run prisma:seed
```

---

## Documentation Links

- [STRIPE_QUICK_START.md](STRIPE_QUICK_START.md) - Quick guide
- [STRIPE_INTEGRATION.md](STRIPE_INTEGRATION.md) - Full documentation
- [PAYMENT_FLOW_DIAGRAM.md](PAYMENT_FLOW_DIAGRAM.md) - Visual flows
- [FRONTEND_INTEGRATION_EXAMPLES.js](FRONTEND_INTEGRATION_EXAMPLES.js) - Frontend code

---

## Quick Reference

**Admin Login:**
- Email: `admin@gmail.com`
- Password: `admin12345`

**Base URL:** `http://localhost:3000`

**Key Endpoints:**
- Create Checkout: `POST /api/payments/create-checkout-session`
- Verify Payment: `GET /api/payments/verify-session/:sessionId`
- Payment History: `GET /api/payments/history`
- Webhook: `POST /api/payments/webhook`

**Test Card:** `4242 4242 4242 4242`
