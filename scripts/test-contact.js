const http = require("http");

// Test contact message
const testData = {
  name: "Test User",
  email: "testuser@example.com",
  subject: "Test Contact Message",
  message:
    "This is a test message from the contact form endpoint to verify email notifications are working properly.",
};

console.log("📧 Testing Contact API Endpoint...");
console.log("Sending to: http://localhost:8000/api/contact");
console.log("-----------------------------------");

const json = JSON.stringify(testData);

const options = {
  hostname: "localhost",
  port: 8000,
  path: "/api/contact",
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Content-Length": json.length,
  },
};

const req = http.request(options, (res) => {
  console.log(`📨 Response Status: ${res.statusCode}`);
  console.log(`📋 Response Headers:`, res.headers);
  console.log("-----------------------------------");

  let data = "";
  res.on("data", (chunk) => {
    data += chunk;
  });

  res.on("end", () => {
    try {
      const parsedData = JSON.parse(data);
      console.log("✅ Response Data:");
      console.log(JSON.stringify(parsedData, null, 2));

      if (parsedData.success) {
        console.log("\n✅ Contact message sent successfully!");
        if (parsedData.emailNotified) {
          console.log("✅ Admin notification email was sent!");
        } else {
          console.log("⚠️  Message saved but admin notification email failed.");
        }
      }
    } catch (e) {
      console.log("❌ Failed to parse response:", data);
    }
  });
});

req.on("error", (error) => {
  console.error("❌ Error:", error.message);
  console.error("Make sure the server is running on localhost:3000");
});

// Write data to request body
req.write(json);
req.end();
