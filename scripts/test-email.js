const nodemailer = require("nodemailer");

// Test email configuration - GoDaddy SMTP (Port 465 SSL)
// const testEmailConfig = {
//   host: "smtpout.secureserver.net",
//   port: 465,
//   secure: true,
//   auth: {
//     user: "information@addvancedai.com",
//     pass: "information15AI*%%",
//   },
// };

const testEmailConfig = {
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: "zaman.maktech@gmail.com",
    pass: "hbay bjsc wfrq ooss",
  },
};

// Create transporter
const transporter = nodemailer.createTransport(testEmailConfig);

// Test email function
async function sendTestEmail() {
  console.log("🔧 Testing email configuration...");
  console.log("From:", testEmailConfig.auth.user);
  console.log("To: shariarhosain1315@gmail.com");
  console.log("-----------------------------------");

  // Verify connection
  try {
    await transporter.verify();
    console.log("✅ SMTP Connection verified successfully!");
  } catch (error) {
    console.error("❌ SMTP Connection failed:", error.message);
    return;
  }

  // Send test email
  const mailOptions = {
    from: `"Addvancedai" <${testEmailConfig.auth.user}>`,
    to: "gangsn490@gmail.com",
    subject: "Test email - Addvancedai Email Service",
    html: `
<!DOCTYPE html>
<html>
<head>
  <style>
    /* Reset and base styles */
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      line-height: 1.5;
      margin: 0;
      padding: 0;
      background-color: #f3f4f6;
    }
    .container {
      max-width: 760px;
      margin: 30px auto;
      background-color: #ffffff;
      border-radius: 14px;
      overflow: hidden;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.08);
    }
    
    /* Header section */
    .header {
      background: linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%);
      padding: 20px 12px;
      text-align: center;
    }
    
    .header h1 {
      margin: 0;
      color: white;
      font-size: 24px;
      font-weight: 600;
      letter-spacing: -0.02em;
    }
    
    .badge {
      background-color: rgba(255, 255, 255, 0.2);
      backdrop-filter: blur(4px);
      display: inline-block;
      padding: 8px 20px;
      border-radius: 10px;
      color: white;
      font-size: 14px;
      font-weight: 500;
      margin-top: 16px;
      border: 1px solid rgba(255, 255, 255, 0.3);
    }
    
    /* Content area */
    .content {
      padding: 12px 10px;
    }
    
    .success-message {
      background-color: #ECFDF3;
      border-radius: 16px;
      padding: 20px;
      margin-bottom: 32px;
      border: 1px solid #ABEFC6;
    }
    
    .success-text {
      color: #065F46;
      font-size: 16px;
      font-weight: 500;
      margin: 0;
    }
    
    /* Info card */
    .info-card {
      background-color: #F9FAFB;
      border-radius: 20px;
      padding: 20px;
      margin: 10px 0;
      border: 1px solid #E5E7EB;
    }
    
    .info-title {
      font-size: 16px;
      font-weight: 600;
      color: #1F2937;
    }
    
    .info-grid {
      display: grid;
      gap: 4px;
    }
    
    .info-row {
      display: flex;
      align-items: flex-start;
      gap: 12px;
    }
    
    .info-label {
      min-width: 80px;
      color: #6B7280;
      font-size: 14px;
      font-weight: 500;
    }
    
    .info-value {
      color: #1F2937;
      font-size: 15px;
      font-weight: 500;
      background-color: white;
      padding: 8px 12px;
      border-radius: 12px;
      flex: 1;
      border: 1px solid #E5E7EB;
    }
    
    /* Message box */
    .message-box {
      background-color: #F9FAFB;
      border-radius: 16px;
      padding: 24px;
      margin: 10px 0;
      text-align: center;
      border: 1px solid #E5E7EB;
    }
    
    .message-box p {
      color: #4B5563;
      font-size: 16px;
      margin: 0 0 12px 0;
    }
    
    .highlight {
      color: #4F46E5;
      font-weight: 600;
    }
    
    /* Footer */
    .footer {
      background-color: #F9FAFB;
      padding: 32px;
      text-align: center;
      border-top: 1px solid #E5E7EB;
    }
    
    .footer p {
      color: #6B7280;
      font-size: 13px;
      margin: 8px 0;
    }
    
    /* Responsive */
    @media (max-width: 600px) {
      .container {
        margin: 16px;
        border-radius: 20px;
      }
      
      .header {
        padding: 32px 20px;
      }
      
      .content {
        padding: 32px 20px;
      }
      
      .info-row {
        flex-direction: column;
        gap: 4px;
      }
      
      .info-label {
        min-width: auto;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- Header -->
    <div class="header">
      <h1>✨ Email Service Test</h1>
      <div class="badge">System Status Check</div>
    </div>
    
    <!-- Content -->
    <div class="content">
      <!-- Success alert -->
      <div class="success-message">
        <p class="success-text">
          <strong>Great news!</strong> Your email service is working perfectly.
        </p>
      </div>
      
      <!-- Main message -->
      <p style="color: #4B5563; font-size: 16px; margin: 0 0 8px 0;">
        Hello there! 👋
      </p>
      <p style="color: #6B7280; font-size: 15px; margin: 0 0 24px 0;">
        This is a system-generated test email to verify that our email service is properly configured and ready to deliver important communications.
      </p>
      
      <!-- Information card -->
      <div class="info-card">
        <div class="info-title">
          Delivery Details
        </div>
        <div class="info-grid">
          <div class="info-row">
            <span class="info-label">From:</span>
            <span class="info-value">no-reply@addvancedai.com</span>
          </div>
          <div class="info-row">
            <span class="info-label">To:</span>
            <span class="info-value">gangsn490@gmail.com</span>
          </div>
          <div class="info-row">
            <span class="info-label">Service:</span>
            <span class="info-value">GoDaddy SMTP ✓</span>
          </div>
          <div class="info-row">
            <span class="info-label">Time:</span>
            <span class="info-value">${new Date().toLocaleString()}</span>
          </div>
        </div>
      </div>
      
      <!-- Message box -->
      <div class="message-box">
        <p style="font-size: 18px; margin-bottom: 8px;">🎉 <span class="highlight">All systems operational</span></p>
        <p style="color: #6B7280; font-size: 15px;">
          This confirmation ensures that you'll receive all future notifications, updates, and important communications without any issues.
        </p>
      </div>   
    </div>
    
    <!-- Footer -->
    <div class="footer">
      <p>© 2025 AddvancedAI. All rights reserved.</p>
      <p style="font-size: 11px; color: #9CA3AF;">
        123 Tech Street, San Francisco, CA 94105
      </p>  
    </div>
  </div>
</body>
</html>
    `,
    text: `Email Service Test
    
Success! Email service is working correctly.

Test Information:
- From: no-reply@addvancedai.com
- To: gangsn490@gmail.com
- Service: GoDaddy SMTP
- Date: ${new Date().toLocaleString()}

If you received this email, the email service is functioning properly!`,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("-----------------------------------");
    console.log("✅ Email sent successfully!");
    console.log("Message ID:", info.messageId);
    console.log("Response:", info.response);
    console.log("-----------------------------------");
    console.log("📧 Check the inbox at: gangsn490@gmail.com");
  } catch (error) {
    console.error("-----------------------------------");
    console.error("❌ Failed to send email");
    console.error("Error:", error.message);
    console.error("-----------------------------------");

    if (error.message.includes("Invalid login")) {
      console.error("💡 Tip: Make sure the email and password are correct.");
      console.error(
        "💡 For GoDaddy, ensure that the SMTP settings are correct and that the account has permission to send emails.",
      );
      console.error(
        "💡 Enable 2FA and generate an App Password at: https://myaccount.google.com/apppasswords",
      );
    }
  }
}

// Run the test
sendTestEmail();
