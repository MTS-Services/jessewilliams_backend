const prisma = require("../config/database");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const {
  generateOTP,
  sendOTPEmail,
  sendWelcomeEmail,
  sendPasswordResetLink,
} = require("./email.service");

/**
 * Generate JWT token (15 days expiry)
 */
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "15d",
  });
};

/**
 * Register user and send OTP
 */
const registerUser = async ({ email, password, fullName }) => {
  // Normalize
  const normalizedEmail = email?.toLowerCase().trim();
  const trimmedName = fullName?.trim();

  // Validation
  if (!normalizedEmail || !password || !trimmedName) {
    throw new Error("Please provide email, password, and full name");
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(normalizedEmail)) {
    throw new Error("Please provide a valid email address");
  }

  if (password.length < 8) {
    throw new Error("Password must be at least 8 characters long");
  }

  if (trimmedName.length < 2) {
    throw new Error("Full name must be at least 2 characters long");
  }

  // Check if user exists (case-insensitive to catch mixed-case duplicates)
  const existingUser = await prisma.user.findFirst({
    where: { email: { equals: normalizedEmail, mode: "insensitive" } },
  });
  if (existingUser) {
    throw new Error("User already exists with this email");
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Generate OTP
  const otp = generateOTP();
  const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  // Create user (unverified)
  const user = await prisma.user.create({
    data: {
      email: normalizedEmail,
      password: hashedPassword,
      fullName: trimmedName,
      emailVerified: false,
      verificationToken: otp,
      verificationTokenExpiry: otpExpiry,
    },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      emailVerified: true,
      createdAt: true,
    },
  });

  // Send OTP email
  await sendOTPEmail(normalizedEmail, otp, trimmedName);

  return user;
};

/**
 * Auto-subscribe new user to Free plan
 * Called after email verification
 */
const autoSubscribeFreePlan = async (userId) => {
  try {
    // 1. Find the Free plan
    const freePlan = await prisma.subscriptionPlan.findFirst({
      where: {
        price: 0,
        isActive: true,
        name: {
          contains: "Free",
          mode: "insensitive",
        },
      },
    });

    if (!freePlan) {
      console.error("❌ Free plan not found! Skipping auto-subscription.");
      return null;
    }

    // 2. Check if user already has a subscription
    const existingSubscription = await prisma.userSubscription.findFirst({
      where: {
        userId,
        status: "ACTIVE",
      },
    });

    if (existingSubscription) {
      console.log(
        "ℹ️  User already has an active subscription, skipping Free plan",
      );
      return existingSubscription;
    }

    // 3. Calculate subscription dates
    const startDate = new Date();
    const endDate = new Date(startDate);

    if (freePlan.duration === "MONTHLY") {
      endDate.setMonth(endDate.getMonth() + 1);
    } else if (freePlan.duration === "ANNUAL") {
      endDate.setFullYear(endDate.getFullYear() + 1);
    } else {
      // For Free plan with no expiry, set far future date
      endDate.setFullYear(endDate.getFullYear() + 100);
    }

    // 4. Create Free plan subscription
    const subscription = await prisma.userSubscription.create({
      data: {
        userId,
        planId: freePlan.id,
        status: "ACTIVE",
        startDate,
        endDate,
        requestsUsed: 0,
        lastResetDate: startDate,
      },
      include: {
        plan: {
          select: {
            name: true,
            maxRequests: true,
          },
        },
      },
    });

    console.log(
      `✅ Auto-subscribed user ${userId} to Free plan (${freePlan.maxRequests} tokens)`,
    );

    return subscription;
  } catch (error) {
    console.error("❌ Error auto-subscribing to Free plan:", error);
    // Don't throw - registration should still succeed even if auto-subscription fails
    return null;
  }
};

/**
 * Verify OTP and complete registration
 */
const verifyOTP = async (email, otp) => {
  const normalizedEmail = email?.toLowerCase().trim();
  const user = await prisma.user.findFirst({
    where: { email: { equals: normalizedEmail, mode: "insensitive" } },
  });

  if (!user) {
    throw new Error("User not found");
  }

  if (user.emailVerified) {
    throw new Error("Email already verified");
  }

  if (!user.verificationToken || user.verificationToken !== otp) {
    throw new Error("Invalid OTP");
  }

  if (new Date() > user.verificationTokenExpiry) {
    throw new Error("OTP has expired");
  }

  // Verify user
  const verifiedUser = await prisma.user.update({
    where: { id: user.id },
    data: {
      emailVerified: true,
      verificationToken: null,
      verificationTokenExpiry: null,
    },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      emailVerified: true,
    },
  });

  // AUTO-SUBSCRIBE TO FREE PLAN
  await autoSubscribeFreePlan(verifiedUser.id);

  // Send welcome email
  await sendWelcomeEmail(normalizedEmail, verifiedUser.fullName || "User");

  // Generate token
  const token = generateToken(verifiedUser.id);

  return { user: verifiedUser, token };
};

/**
 * Resend OTP
 */
const resendOTP = async (email) => {
  const normalizedEmail = email?.toLowerCase().trim();
  const user = await prisma.user.findFirst({
    where: { email: { equals: normalizedEmail, mode: "insensitive" } },
  });

  if (!user) {
    throw new Error("User not found");
  }

  if (user.emailVerified) {
    throw new Error("Email already verified");
  }

  // Generate new OTP
  const otp = generateOTP();
  const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  // Update user
  await prisma.user.update({
    where: { id: user.id },
    data: {
      verificationToken: otp,
      verificationTokenExpiry: otpExpiry,
    },
  });

  // Send OTP email
  await sendOTPEmail(user.email, otp, user.fullName);

  return { success: true };
};

/**
 * Login user
 */
const loginUser = async (email, password) => {
  const normalizedEmail = email?.toLowerCase().trim();
  // Find user (case-insensitive to handle existing mixed-case emails)
  const user = await prisma.user.findFirst({
    where: { email: { equals: normalizedEmail, mode: "insensitive" } },
  });

  if (!user) {
    throw new Error("Invalid credentials");
  }

  // Check password
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new Error("Invalid credentials");
  }

  // Check if email is verified
  if (!user.emailVerified) {
    throw new Error("Please verify your email first");
  }

  // Check if account is active
  if (!user.isActive) {
    throw new Error("Account is deactivated");
  }

  // ENSURE USER HAS FREE PLAN (safety net)
  // In case verification happened but subscription failed
  const hasSubscription = await prisma.userSubscription.findFirst({
    where: {
      userId: user.id,
      status: "ACTIVE",
    },
  });

  if (!hasSubscription) {
    console.log(
      "⚠️  User has no active subscription, auto-subscribing to Free plan...",
    );
    await autoSubscribeFreePlan(user.id);
  }

  // Generate token
  const token = generateToken(user.id);

  // Remove password from response
  const { password: _, ...userWithoutPassword } = user;

  return { user: userWithoutPassword, token };
};

/**
 * Forgot Password - Generate reset token and send email
 */
const forgotPassword = async (email) => {
  const normalizedEmail = email?.toLowerCase().trim();
  // Find user (case-insensitive to handle existing mixed-case emails)
  const user = await prisma.user.findFirst({
    where: { email: { equals: normalizedEmail, mode: "insensitive" } },
  });

  if (!user) {
    throw new Error("No user found with this email address");
  }

  if (!user.emailVerified) {
    throw new Error("Please verify your email first before resetting password");
  }

  // Generate reset token (32 bytes = 64 hex characters)
  const resetToken = crypto.randomBytes(32).toString("hex");
  const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  // Save hashed token to database
  const hashedToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetPasswordToken: hashedToken,
      resetPasswordExpiry: resetTokenExpiry,
    },
  });

  // Send reset email with original token (not hashed)
  await sendPasswordResetLink(user.email, resetToken, user.fullName || "User");

  return { success: true };
};

/**
 * Reset Password - Verify token and update password
 */
const resetPassword = async (token, newPassword) => {
  if (!token || !newPassword) {
    throw new Error("Please provide reset token and new password");
  }

  // Hash the token from URL to compare with DB
  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  // Find user with valid token
  const user = await prisma.user.findFirst({
    where: {
      resetPasswordToken: hashedToken,
      resetPasswordExpiry: {
        gt: new Date(),
      },
    },
  });

  if (!user) {
    throw new Error("Invalid or expired reset token");
  }

  // Hash new password
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  // Update password and clear reset token
  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: hashedPassword,
      resetPasswordToken: null,
      resetPasswordExpiry: null,
    },
  });

  return { success: true };
};

module.exports = {
  registerUser,
  verifyOTP,
  resendOTP,
  loginUser,
  generateToken,
  autoSubscribeFreePlan,
  forgotPassword,
  resetPassword,
};
