require("dotenv").config();
const nodemailer = require("nodemailer");

// Hardcoded credentials that work (from test-email.js)
const workingConfig = {
  host: "smtpout.secureserver.net",
  port: 465,
  secure: true,
  auth: {
    user: "information@addvancedai.com",
    pass: "information15AI*%%",
  },
};

// Environment variables config
const envConfig = {
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT),
  secure: process.env.EMAIL_SECURE === "true",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
};

console.log("🔍 Credential Comparison");
console.log("=====================================");
console.log("HARDCODED (works):");
console.log("  user:", JSON.stringify(workingConfig.auth.user));
console.log("  pass:", JSON.stringify(workingConfig.auth.pass));
console.log("  host:", JSON.stringify(workingConfig.host));
console.log("  port:", workingConfig.port);
console.log("  secure:", workingConfig.secure);

console.log("\nENVIRONMENT (from .env):");
console.log("  user:", JSON.stringify(envConfig.auth.user));
console.log("  pass:", JSON.stringify(envConfig.auth.pass));
console.log("  host:", JSON.stringify(envConfig.host));
console.log("  port:", envConfig.port);
console.log("  secure:", envConfig.secure);

console.log("\n📊 Character-by-character password comparison:");
console.log("Hardcoded length:", workingConfig.auth.pass.length);
console.log(
  "Hardcoded:",
  workingConfig.auth.pass
    .split("")
    .map((c) => `'${c}'(${c.charCodeAt(0)})`)
    .join(" "),
);

console.log("\nEnv length:", envConfig.auth.pass.length);
console.log(
  "Env:",
  envConfig.auth.pass
    .split("")
    .map((c) => `'${c}'(${c.charCodeAt(0)})`)
    .join(" "),
);

console.log("\n=====================================");

// Test both
console.log("\n🧪 Testing with hardcoded credentials...");
const hardcodedTransporter = nodemailer.createTransport(workingConfig);

hardcodedTransporter.verify((error, success) => {
  if (error) {
    console.error("❌ Hardcoded config verification failed:", error.message);
  } else {
    console.log("✅ Hardcoded config verification successful!");
  }

  console.log("\n🧪 Testing with environment variables...");
  const envTransporter = nodemailer.createTransport(envConfig);

  envTransporter.verify((error2, success2) => {
    if (error2) {
      console.error("❌ Env config verification failed:", error2.message);
    } else {
      console.log("✅ Env config verification successful!");
    }
  });
});
