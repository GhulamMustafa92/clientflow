const mongoose = require("mongoose");

const campaignSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    channel: { type: String, enum: ["Email", "LinkedIn", "WhatsApp", "Paid Ads", "Social", "Event"], default: "Email" },
    status: { type: String, enum: ["Draft", "Active", "Paused", "Completed"], default: "Draft" },
    budget: { type: Number, min: 0, default: 0 },
    spent: { type: Number, min: 0, default: 0 },
    leads: { type: Number, min: 0, default: 0 },
    conversions: { type: Number, min: 0, default: 0 },
    revenue: { type: Number, min: 0, default: 0 },
    startDate: { type: String, trim: true, default: "" },
    endDate: { type: String, trim: true, default: "" },
    owner: { type: String, trim: true, default: "Unassigned" },
    notes: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

campaignSchema.pre("validate", function () {
  if (this.startDate && this.endDate && this.endDate < this.startDate) {
    this.invalidate("endDate", "End date start date se pehle nahi ho sakti");
  }
});

campaignSchema.set("toJSON", { virtuals: true, versionKey: false });

module.exports = mongoose.models.Campaign || mongoose.model("Campaign", campaignSchema);
