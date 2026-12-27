const mongoose = require("mongoose");

const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 150 },
    email: { type: String, trim: true, lowercase: true, default: "" },
    phone: { type: String, trim: true, default: "" },
    company: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

contactSchema.set("toJSON", { virtuals: true, versionKey: false });

module.exports =
  mongoose.models.Contact || mongoose.model("Contact", contactSchema);
