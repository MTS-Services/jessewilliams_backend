const nodemailer = require("nodemailer");

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT),
  secure: process.env.EMAIL_SECURE === "true",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Verify transporter configuration
transporter.verify((error, success) => {
  if (error) {
    console.error("❌ Email service error:", error);
  } else {
    console.log("✅ Email service ready");
  }
});

/**
 * Generate 6-digit OTP
 */
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Send OTP email for registration
 */
const sendOTPEmail = async (email, otp, fullName = "User") => {
  const mailOptions = {
    from: `"AddvancedAI" <${process.env.EMAIL_FROM}>`,
    to: email,
    subject: "Verify Your Email - AddvancedAI",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .otp-box { background: white; border: 2px dashed #667eea; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px; }
          .otp-code { font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 5px; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div style="text-align: center; padding: 20px 0;">
            <img src="https://addvancedai.com/img/addvanced-ai-logo.png" alt="AddvancedAI Logo" style="max-width: 200px; height: auto;">
          </div>
          <div class="header">
            <h1>Email Verification</h1>
          </div>
          <div class="content">
            <h2>Hello ${fullName}!</h2>
            <p>Thank you for registering with AddvancedAI. Please use the following OTP to verify your email address:</p>
            
            <div class="otp-box">
              <p style="margin: 0; font-size: 14px; color: #666;">Your OTP Code</p>
              <div class="otp-code">${otp}</div>
              <p style="margin: 10px 0 0 0; font-size: 12px; color: #999;">Valid for 10 minutes</p>
            </div>
            
            <p>If you didn't request this verification, please ignore this email.</p>
            
            <div class="footer">
              <p>&copy; 2025 AddvancedAI. All rights reserved.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error("Email send error:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Send welcome email after verification
 */
const sendWelcomeEmail = async (email, fullName) => {
  const mailOptions = {
    from: `"AddvancedAI" <${process.env.EMAIL_FROM}>`,
    to: email,
    subject: "Welcome to AddvancedAI",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div style="text-align: center; padding: 20px 0;">
            <img src="https://addvancedai.com/img/addvanced-ai-logo.png" alt="AddvancedAI Logo" style="max-width: 200px; height: auto;">
          </div>
          <div class="header">
            <h1>Welcome to AddvancedAI!</h1>
          </div>
          <div class="content">
            <h2>Hello ${fullName}!</h2>
            <p>Your email has been successfully verified. Welcome to our AI-powered real estate investment platform!</p>
            
            <p>Get started by exploring our GPT tools:</p>
            <ul>
              <li><strong>Deal Hunter GPT</strong> - Find profitable investment opportunities</li>
              <li><strong>Underwriting Analyzer</strong> - Perform detailed financial analysis</li>
              <li><strong>Offer & Outreach</strong> - Generate professional communications</li>
            </ul>
            
            <div style="text-align: center;">
              <a href="${process.env.FRONTEND_URL}" class="button">Explore Now</a>
            </div>
            
            <p>If you have any questions, feel free to reach out to our support team.</p>
            
            <p>Best regards,<br>The AddvancedAI Team</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error("Email send error:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Send password reset OTP
 */
const sendPasswordResetOTP = async (email, otp, fullName) => {
  const mailOptions = {
    from: `"AddvancedAI" <${process.env.EMAIL_FROM}>`,
    to: email,
    subject: "Password Reset OTP - AddvancedAI",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #dc3545; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .otp-box { background: white; border: 2px dashed #dc3545; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px; }
          .otp-code { font-size: 32px; font-weight: bold; color: #dc3545; letter-spacing: 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div style="text-align: center; padding: 20px 0;">
            <img src="https://addvancedai.com/img/addvanced-ai-logo.png" alt="AddvancedAI Logo" style="max-width: 200px; height: auto;">
          </div>
          <div class="header">
            <h1>Password Reset Request</h1>
          </div>
          <div class="content">
            <h2>Hello ${fullName}!</h2>
            <p>We received a request to reset your password. Use the following OTP to continue:</p>
            
            <div class="otp-box">
              <p style="margin: 0; font-size: 14px; color: #666;">Your OTP Code</p>
              <div class="otp-code">${otp}</div>
              <p style="margin: 10px 0 0 0; font-size: 12px; color: #999;">Valid for 10 minutes</p>
            </div>
            
            <p><strong>If you didn't request this, please ignore this email and your password will remain unchanged.</strong></p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error("Email send error:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Send password reset link
 */
const sendPasswordResetLink = async (email, resetToken, fullName) => {
  const resetUrl = `${process.env.FRONTEND_URL}/auth/reset-password?token=${resetToken}`;

  const mailOptions = {
    from: `"AddvancedAI" <${process.env.EMAIL_FROM}>`,
    to: email,
    subject: "Reset Your Password - AddvancedAI",
    html: `
     <!doctype html>
<html lang="en">
  <head>
    <style>
      body {
        font-family: Arial, sans-serif;
        line-height: 1.6;
        color: #333;
      }
      .container {
        max-width: 600px;
        margin: 0 auto;
        padding: 20px;
      }
      .header {
        background: linear-gradient(135deg, #4465f8 0%, #422d57 100%);
        color: white;
        padding: 30px;
        text-align: center;
        border-radius: 10px 10px 0 0;
      }
      .content {
        background: #f9f9f9;
        padding: 30px;
        border-radius: 0 0 10px 10px;
      }
      .button {
        display: inline-block;
        background: #667eea;
        color: white;
        padding: 15px 40px;
        text-decoration: none;
        border-radius: 5px;
        margin: 20px 0;
        font-weight: bold;
      }
      .warning {
        background: #fff3cd;
        border-left: 4px solid #ffc107;
        padding: 15px;
        margin: 20px 0;
      }
      .footer {
        text-align: center;
        margin-top: 20px;
        color: #666;
        font-size: 12px;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div style="text-align: center; padding: 20px 0;">
        <img src="https://addvancedai.com/img/addvanced-ai-logo.png" alt="AddvancedAI Logo" style="max-width: 200px; height: auto;">
      </div>
      <div class="header">
        <h4>🔒 Password Reset Request</h4>
      </div>
      <div class="content">
        <h4>Hello ${fullName}!</h4>
        <p>
          We received a request to reset your password. Click the button below
          to reset it:
        </p>

        <div style="text-align: center">
          <a href="${resetUrl}" class="button">Reset Password</a>
        </div>

        <p>Or copy and paste this link into your browser:</p>
        <p
          style="
            word-break: break-all;
            background: white;
            padding: 10px;
            border-radius: 5px;
            font-size: 12px;
          "
        >
          ${resetUrl}
        </p>

        <div class="warning">
          <strong>⚠️ Important:</strong> This link will expire in 1 hour for
          security reasons.
        </div>

        <p>
          <strong
            >If you didn't request this password reset, please ignore this email
            and your password will remain unchanged.</strong
          >
        </p>

        <div class="footer">
          <p>&copy; 2025 AddvancedAI. All rights reserved.</p>
        </div>
      </div>
    </div>
  </body>
</html>

    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error("Email send error:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Send contact message notification to admin
 */
const sendContactMessageEmail = async (contactData) => {
  const { name, email, subject, message } = contactData;
  const adminEmail = process.env.ADMIN_EMAIL;

  if (!adminEmail) {
    console.error("Admin email not configured");
    return { success: false, error: "Admin email not configured" };
  }

  const mailOptions = {
    from: `"Contact AddvancedAI" <${process.env.EMAIL_FROM}>`,
    to: adminEmail,
    replyTo: email,
    subject: `New Contact Message: ${subject || "No Subject"}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #203286 0%, #18161a 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .header h1 { margin: 0; font-size: 18px; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .info-box { background: white; border-left: 4px solid #667eea; padding: 15px; margin: 20px 0; border-radius: 4px; }
          .message-box { background: white; border: 1px solid #ddd; padding: 20px; margin: 20px 0; border-radius: 4px; white-space: pre-wrap; word-break: break-word; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
          strong { color: #667eea; }
        </style>
      </head>
      <body>
        <div class="container">
        <div class="header">
        <div style="text-align: center; padding: 10px 0;">
          <img src="https://addvancedai.com/img/addvanced-ai-logo.png" alt="AddvancedAI Logo" style="max-width: 200px; height: auto;">
        </div>
            <h1>✨ New Contact Message Received from (${name})</h1>
          </div>
          <div class="content">
            <div class="info-box">
              <p><strong>From:</strong> ${name}</p>
              <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
              <p><strong>Subject:</strong> ${subject || "No Subject"}</p>
              <p><strong>Received:</strong> ${new Date().toLocaleString()}</p>
            </div>
            
            <h3>Received Message:</h3>
            <div class="message-box">${message}</div>
            
            <p style="margin-top: 20px; padding: 15px; background: #e7f3ff; border-left: 4px solid #2196F3; border-radius: 4px;">
              <strong>💡 Tip:</strong> You can reply directly to this email using the email address above.
            </p>
            
            <div class="footer">
              <p>&copy; 2025 AddvancedAI. All rights reserved.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `New Contact Message Received

From: ${name}
Email: ${email}
Subject: ${subject || "No Subject"}
Received: ${new Date().toLocaleString()}

Message:
${message}

---
You can reply directly to this email using the email address above.`,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Error sending contact notification email:", error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  generateOTP,
  sendOTPEmail,
  sendWelcomeEmail,
  sendPasswordResetOTP,
  sendPasswordResetLink,
  sendContactMessageEmail,
};
