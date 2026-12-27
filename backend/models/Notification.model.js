const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    message: { type: String, default: "" },
    category: { type: String, enum: ["Invoices", "Leads", "Tasks", "Meetings", "Deals"], required: true },
    priority: { type: String, enum: ["High", "Normal"], default: "Normal" },
    read: { type: Boolean, default: false },
    route: { type: String, default: "" },
  },
  { timestamps: true, minimize: false }
);

schema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: function (doc, ret) {
    ret.time = doc.createdAt.toLocaleString("en-PK", { timeZone: "Asia/Karachi" });
    return ret;
  },
});

module.exports = mongoose.models.Notification || mongoose.model("Notification", schema);
