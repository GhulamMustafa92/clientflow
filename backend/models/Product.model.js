const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ["Product", "Service"], default: "Product" },
    category: { type: String, trim: true, default: "General" },
    price: { type: Number, min: 0, default: 0 },
    billing: { type: String, enum: ["one-time", "monthly"], default: "one-time" },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
    sku: { type: String, trim: true, default: "" },
    description: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

productSchema.set("toJSON", { virtuals: true, versionKey: false });

module.exports = mongoose.models.Product || mongoose.model("Product", productSchema);
