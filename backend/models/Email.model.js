const mongoose = require("mongoose");
const { today } = require("../utils/helpers");

const emailSchema = new mongoose.Schema(
  {
    subject: { type: String, required: true, trim: true },
    audience: { type: String, default: "All Customers" },
    status: { type: String, enum: ["Draft", "Scheduled", "Sent"], default: "Draft" },
    recipients: { type: Number, min: 0, default: 0 },
    opened: { type: Number, min: 0, default: 0 },
    clicked: { type: Number, min: 0, default: 0 },
    bounced: { type: Number, min: 0, default: 0 },
    sentDate: { type: String, trim: true, default: "" },
    sender: { type: String, trim: true, default: "Marketing Team" },
    body: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

emailSchema.pre("validate", function () {
  if (this.status === "Sent" && !this.sentDate) this.sentDate = today();
});

emailSchema.set("toJSON", { virtuals: true, versionKey: false });

module.exports = mongoose.models.Email || mongoose.model("Email", emailSchema);
