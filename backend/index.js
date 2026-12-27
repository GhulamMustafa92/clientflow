
const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const cors = require("cors");
const dns = require("dns");

const connectDB = require("./DB/db");

// Routes
const activityRoutes = require("./routes/Activities.routes");
const meetingRoutes = require("./routes/Meetings.routes");
const messageRoutes = require("./routes/Messages.routes");
const taskRoutes = require("./routes/Tasks.routes");
const paymentRoutes = require("./routes/Payments.routes");
const productRoutes = require("./routes/Products.routes");
const quotationRoutes = require("./routes/Quotations.routes");
const invoiceRoutes = require("./routes/Invoices.routes");
const contactRoutes = require("./routes/Contacts.routes");
const campaignRoutes = require("./routes/Campaigns.routes");
const emailRoutes = require("./routes/Emails.routes");
const notificationRoutes = require("./routes/Notifications.routes");
const profileRoutes = require("./routes/Profile.routes");
const roleRoutes = require("./routes/Roles.routes");
const segmentRoutes = require("./routes/Segments.routes");
const settingsRoutes = require("./routes/Settings.routes");
const teamMemberRoutes = require("./routes/TeamMembers.routes");
const ticketRoutes = require("./routes/Tickets.routes");
const aiRoutes = require("./routes/AI.routes");

// DNS fix for local development
if (!process.env.VERCEL) {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
}

const app = express();

app.set("trust proxy", 1);

const clientUrl = (process.env.CLIENT_URL || "http://localhost:5173")
    .replace(/\/+$/, "");

app.use(cors({ origin: clientUrl }));
app.use(express.json({ limit: "1mb" }));

// Database connection
connectDB();

// Home route
app.get("/", (req, res) => {
    res.json({ status: "API is running" });
});

// AI Chat API
app.use("/api/chat", aiRoutes);

// API Routes
app.use("/api/leads", require("./routes/Leads.routes.js"));
app.use("/api/deals", require("./routes/Deals.routes.js"));
app.use("/api/customers", require("./routes/Customers.routes.js"));
app.use("/api/dashboard", require("./routes/Dashboard.routes.js"));
app.use("/api/activities", activityRoutes);
app.use("/api/meetings", meetingRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/products", productRoutes);
app.use("/api/quotations", quotationRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/contacts", contactRoutes);
app.use("/api/campaigns", campaignRoutes);
app.use("/api/emails", emailRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/roles", roleRoutes);
app.use("/api/segments", segmentRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/team-members", teamMemberRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/team", teamMemberRoutes);

// 404 API route
app.use("/api", (req, res) => {
    res.status(404).json({
        error: `API route not found: ${req.method} ${req.path}`
    });
});

// Local server
if (!process.env.VERCEL) {
    const port = process.env.PORT || 5000;

    app.listen(port, () => {
        console.log("Server started on", port);
    });
}

module.exports = app;
