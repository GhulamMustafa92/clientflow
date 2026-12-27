const mongoose = require("mongoose");
const shared = require("./shared");

const paymentSchema = new mongoose.Schema({
  amount: { type: Number, required: true, min: 0.01 },
  method: {
    type: String,
    enum: ["Cash", "Bank Transfer", "Card", "Easypaisa", "JazzCash"],
    required: true,
  },
  date: { type: String, required: true },
  reference: { type: String, trim: true, default: "" },
  notes: { type: String, default: "" },
});

const invoiceSchema = new mongoose.Schema(
  {
    number: { type: String, required: true, unique: true },
    customerId: { type: String, required: true },
    customer: { type: shared.customerSchema, required: true },
    dealId: String,
    deal: String,
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    dueDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    terms: String,
    items: {
      type: [shared.itemSchema],
      validate: [(items) => items.length > 0, "Invoice mein kam az kam aik item zaroori hai"],
    },
    discount: { type: Number, min: 0, max: 100, default: 0 },
    tax: { type: Number, min: 0, max: 100, default: 0 },
    notes: String,
    conditions: String,
    payments: [paymentSchema],
    state: { type: String, default: "Draft" },
  },
  // do payments aik saath aayein to balance se zyada save na ho
  { timestamps: true, optimisticConcurrency: true }
);

invoiceSchema.set("toJSON", { virtuals: true, versionKey: false });

module.exports = mongoose.models.Invoice || mongoose.model("Invoice", invoiceSchema);
