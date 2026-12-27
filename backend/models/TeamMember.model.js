const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, default: "" },
    role: { type: String, default: "Sales Rep" },
    department: { type: String, trim: true, default: "Sales" },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
    target: { type: Number, min: 0, default: 0 },
    revenue: { type: Number, min: 0, default: 0 },
    dealsWon: { type: Number, min: 0, default: 0 },
    joinedAt: { type: String, default: () => new Date().toISOString().slice(0, 10) },
  },
  { timestamps: true, minimize: false }
);

schema.set("toJSON", { virtuals: true, versionKey: false });

module.exports = mongoose.models.TeamMember || mongoose.model("TeamMember", schema);
