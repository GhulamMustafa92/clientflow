const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    company: String,
    email: String,
    phone: String,
    address: String,
  },
  { _id: false }
);

const itemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    qty: { type: Number, required: true, min: [0.001, "Quantity 0 se zyada honi chahiye"] },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

module.exports = { customerSchema, itemSchema };
