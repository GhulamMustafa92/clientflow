const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    ticketNo: { type: String, required: true, unique: true },
    subject: { type: String, required: true, trim: true },
    category: { type: String, default: "General" },
    priority: { type: String, enum: ["Low", "Normal", "High"], default: "Normal" },
    status: { type: String, enum: ["Open", "In Progress", "Resolved"], default: "Open" },
    requester: { type: String, trim: true, default: "Workspace User" },
    message: { type: String, trim: true, default: "" },
  },
  { timestamps: true, minimize: false }
);

schema.set("toJSON", {
  versionKey: false,
  transform: function (doc, ret) {
    ret.id = doc.ticketNo; // page TKT-101 ko id samajhta hai
    ret.updatedAt = doc.updatedAt.toLocaleString("en-PK", { timeZone: "Asia/Karachi" });
    return ret;
  },
});

module.exports = mongoose.models.Ticket || mongoose.model("Ticket", schema);
