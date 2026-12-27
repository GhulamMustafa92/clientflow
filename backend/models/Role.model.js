const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, trim: true, default: "" },
    isSystem: { type: Boolean, default: false },
    // { leads: { view: true, create: false, ... }, ... }
    permissions: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, minimize: false }
);

schema.set("toJSON", { virtuals: true, versionKey: false });

module.exports = mongoose.models.Role || mongoose.model("Role", schema);
