const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    key: { type: String, default: "main", unique: true },
    companyName: { type: String, trim: true, default: "MyCRM Workspace" },
    supportEmail: { type: String, trim: true, default: "support@mycrm.pk" },
    website: { type: String, trim: true, default: "https://mycrm.pk" },
    timezone: { type: String, default: "Asia/Karachi" },
    currency: { type: String, enum: ["USD", "PKR", "EUR", "GBP"], default: "USD" },
    target: { type: Number, min: 0, default: 150000 },
    taxRate: { type: Number, min: 0, max: 100, default: 16 },
    invoicePrefix: { type: String, trim: true, default: "INV-" },
    emailAlerts: { type: Boolean, default: true },
    overdueAlerts: { type: Boolean, default: true },
    dailyDigest: { type: Boolean, default: false },
    twoFactorAuth: { type: Boolean, default: false },
    sessionTimeout: { type: Number, min: 5, default: 60 },
  },
  { timestamps: true, minimize: false }
);

schema.set("toJSON", { virtuals: true, versionKey: false });

module.exports = mongoose.models.Setting || mongoose.model("Setting", schema);
