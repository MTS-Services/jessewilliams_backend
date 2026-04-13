require("dotenv").config();
const nodemailer = require("nodemailer");

console.log("🔍 Email Service Configuration Diagnostic");
console.log("=====================================");
console.log("EMAIL_HOST:", process.env.EMAIL_HOST);
console.log("EMAIL_PORT:", process.env.EMAIL_PORT);
console.log("EMAIL_SECURE:", process.env.EMAIL_SECURE);
console.log("EMAIL_USER:", process.env.EMAIL_USER);
console.log(
  "EMAIL_PASS:",
  process.env.EMAIL_PASS ? "***configured***" : "❌ NOT SET",
);
console.log("EMAIL_FROM:", process.env.EMAIL_FROM);
console.log("ADMIN_EMAIL:", process.env.ADMIN_EMAIL);
console.log("=====================================\n");

// Create a test transporter with env variables (like email.service.js does)
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT),
  secure: process.env.EMAIL_SECURE === "true",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

console.log("🧪 Testing transporter configuration...");

transporter.verify((error, success) => {
  if (error) {
    console.error("❌ Email service verification failed:");
    console.error("Error:", error.message);
    console.error("Code:", error.code);
    console.error("Response Code:", error.responseCode);
  } else {
    console.log("✅ Email service verified successfully!");

    // Try to send a test email to admin
    console.log("\n📧 Attempting to send test email to admin...");

    const mailOptions = {
      from: `"AddvancedAI" <${process.env.EMAIL_FROM}>`,
      to: process.env.ADMIN_EMAIL,
      subject: "Test Email from Contact Feature",
      html: `
        <h2>Contact Feature Email Test</h2>
        <p>This is a test email to verify that contact messages can be sent to the admin email.</p>
        <p><strong>Test from:</strong> Contact feature diagnostic</p>
        <p><strong>Timestamp:</strong> ${new Date().toLocaleString()}</p>
      `,
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.error("❌ Failed to send test email:");
        console.error("Error:", error.message);
      } else {
        console.log("✅ Test email sent successfully!");
        console.log("Message ID:", info.messageId);
        console.log("Response:", info.response);
      }
    });
  }
});
