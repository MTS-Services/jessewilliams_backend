// routes/meta.route.js

const express = require("express");
const router = express.Router();

router.get("/project-info", (req, res) => {
  try {
    res.status(200).json({
      project: {
        name: "Deal Hunter",
        description:
          "Backend API for a Custom GPT Investment Analyzer platform with subscription billing, AI chat, and investor profiling.",
        version: "1.0.0",
        status: "production",
        frontend: "https://addvancedai.com",
        features: [
          "JWT Authentication with OTP Email Verification",
          "Password Reset Flow",
          "Investor Onboarding Profiles",
          "GPT Product Management",
          "AI Chat with Persistent Session History",
          "AI Response Feedback (Good/Bad Ratings)",
          "Subscription Plans (Monthly & Annual)",
          "Stripe Checkout & Webhook Processing",
          "Payment History & Admin Refunds",
          "Order Tracking",
          "Contact Form with Email Notification",
          "Admin Dashboard (Users, Orders, Subscriptions)",
          "Role-Based Access Control (User / Admin)",
        ],
      },
      techStack: {
        runtime: "Node.js",
        framework: "Express.js 4.18",
        database: "PostgreSQL",
        orm: "Prisma 5.7",
        auth: ["JSON Web Token (JWT)", "bcryptjs"],
        payments: "Stripe 14",
        email: ["Nodemailer", "Resend"],
        security: ["Helmet", "CORS"],
        uploader: "Multer",
        httpClient: "Axios",
        validation: "express-validator",
        logging: "Morgan",
        devTools: ["Nodemon"],
      },
      author: {
        name: "Nayem Islam",
        role: "Full Stack Developer",
        email: "inaeem707@gmail.com",
        github: "https://github.com/Nayem707",
        linkedin: "https://www.linkedin.com/in/naeem-islam-260522381/",
        responsibilities: [
          "System Architecture",
          "Backend API Design (Node.js + Express)",
          "Database Design (PostgreSQL + Prisma)",
          "Stripe Payment Integration",
          "AI / GPT Integration",
          "Authentication & Security",
          "Deployment & DevOps",
        ],
      },
      apiRoutes: [
        {
          path: "/api/auth",
          description:
            "Registration, OTP verification, login, password reset, profile",
        },
        {
          path: "/api/profile",
          description: "Investor onboarding profile CRUD",
        },
        { path: "/api/gpts", description: "GPT product management" },
        { path: "/api/ai", description: "AI proxy requests & chat feedback" },
        { path: "/api/chat", description: "Persistent chat session history" },
        {
          path: "/api/subscriptions",
          description: "Subscription plans, subscribe, cancel, usage",
        },
        {
          path: "/api/payments",
          description: "Stripe checkout, webhooks, payment history, refunds",
        },
        { path: "/api/orders", description: "Order creation and tracking" },
        { path: "/api/contact", description: "Contact form submission" },
        {
          path: "/api/admin",
          description: "Admin dashboard, user/order/subscription management",
        },
        { path: "/api/meta", description: "Project metadata" },
      ],
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch project info",
      error: error.message,
    });
  }
});

module.exports = router;
