const mongoose = require("mongoose");

const segmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    type: { type: String, enum: ["Dynamic", "Static"], default: "Dynamic" },
    status: { type: String, enum: ["Active", "Paused"], default: "Active" },
    criteria: { type: String, trim: true, default: "Manual selection" },
    customerCount: { type: Number, min: 0, default: 0 },
    avgValue: { type: Number, min: 0, default: 0 },
    totalRevenue: { type: Number, min: 0, default: 0 },
    owner: { type: String, trim: true, default: "Unassigned" },
    color: { type: String, default: "#4F46E5" },
  },
  { timestamps: true }
);

// total revenue server khud nikalta hai
segmentSchema.pre("validate", function () {
  this.totalRevenue = this.customerCount * this.avgValue;
});

segmentSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: function (doc, ret) {
    // page ko sirf YYYY-MM-DD chahiye
    ret.updatedAt = doc.updatedAt.toISOString().slice(0, 10);
    return ret;
  },
});

module.exports = mongoose.models.Segment || mongoose.model("Segment", segmentSchema);
