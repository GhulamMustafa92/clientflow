const mongoose = require("mongoose");
const shared = require("./shared");

const quotationSchema = new mongoose.Schema(
  {
    number: { type: String, required: true, unique: true },
    customerId: { type: String, required: true },
    customer: { type: shared.customerSchema, required: true },
    dealId: { type: String, default: "" },
    date: { type: String, required: true },
    validUntil: { type: String, required: true },
    items: {
      type: [shared.itemSchema],
      validate: [(list) => list.length > 0, "Kam az kam aik item chahiye"],
    },
    discount: { type: Number, min: 0, max: 100, default: 0 },
    tax: { type: Number, min: 0, max: 100, default: 0 },
    notes: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Draft", "Sent", "Accepted", "Rejected"],
      default: "Draft",
    },
    invoiceNumber: { type: String, default: "" },
  },
  { timestamps: true }
);

quotationSchema.set("toJSON", { virtuals: true, versionKey: false });

module.exports = mongoose.models.Quotation || mongoose.model("Quotation", quotationSchema);
