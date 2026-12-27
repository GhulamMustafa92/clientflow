const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    fullName: { type: String, trim: true, default: "" },
    jobTitle: { type: String, trim: true, default: "" },
    email: { type: String, trim: true, default: "" },
    phone: { type: String, trim: true, default: "" },
    department: { type: String, trim: true, default: "" },
    company: { type: String, trim: true, default: "" },
    location: { type: String, trim: true, default: "" },
    website: { type: String, trim: true, default: "" },
    bio: { type: String, trim: true, default: "" },
    avatarUrl: { type: String, trim: true, default: "" },
    signature: { type: String, trim: true, default: "" },
    userId: { type: String, required: true, unique: true },
    role: { type: String, default: "Sales Rep" },
    timezone: { type: String, default: "Asia/Karachi" },
    language: { type: String, default: "English" },
    monthlyTarget: { type: Number, min: 0, default: 0 },
    revenueWon: { type: Number, default: 0 },
    dealsClosed: { type: Number, default: 0 },
    leadsAssigned: { type: Number, default: 0 },
    emailNotifications: { type: Boolean, default: true },
    taskReminders: { type: Boolean, default: true },
    dealUpdates: { type: Boolean, default: true },
    weeklyDigest: { type: Boolean, default: false },
    loginAlerts: { type: Boolean, default: true },
  },
  { timestamps: true, minimize: false }
);

schema.set("toJSON", { virtuals: true, versionKey: false });

module.exports = mongoose.models.Profile || mongoose.model("Profile", schema);
