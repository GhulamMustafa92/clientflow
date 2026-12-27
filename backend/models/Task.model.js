const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    time: { type: String, default: "" },
    priority: { type: String, enum: ["High", "Medium", "Low"], default: "Medium" },
    done: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// response mein `id` bhi aaye
taskSchema.set("toJSON", { virtuals: true, versionKey: false });

module.exports = mongoose.models.Task || mongoose.model("Task", taskSchema);