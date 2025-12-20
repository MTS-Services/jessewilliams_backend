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
