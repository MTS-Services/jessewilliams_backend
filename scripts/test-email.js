const nodemailer = require("nodemailer");

// Test email configuration - GoDaddy SMTP (Port 465 SSL)
const testEmailConfig = {
  host: "smtpout.secureserver.net",
  port: 465,
  secure: true,
  auth: {
    user: "information@addvancedai.com",
    pass: "information15AI*%%",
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
    from: `"AdvancedAI Test" <${testEmailConfig.auth.user}>`,
    to: "gangsn490@gmail.com",
    subject: "Test Email - AdvancedAI Email Service",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .info-box { background: white; border-left: 4px solid #667eea; padding: 15px; margin: 20px 0; }
          .success { color: #28a745; font-size: 18px; font-weight: bold; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Email Service Test</h1>
          </div>
          <div class="content">
            <p class="success">Success! Email service is working correctly.</p>
            
            <div class="info-box">
              <h3>Test Information:</h3>
              <p><strong>From:</strong> no-reply@addvancedai.com</p>
              <p><strong>To:</strong> gangsn490@gmail.com</p>
              <p><strong>Service:</strong> GoDaddy SMTP</p>
              <p><strong>Date:</strong> ${new Date().toLocaleString()}</p>
            </div>
            
            <p>This is a test email to verify that the email service is configured correctly and working as expected.</p>
            
            <p>If you received this email, it means the email service is functioning properly! ✨</p>
            
            <div class="footer">
              <p>&copy; 2025 AdvancedAI. All rights reserved.</p>
            </div>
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
