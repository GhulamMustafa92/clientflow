const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    contactId: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    channel: {
      type: String,
      enum: ["Email", "WhatsApp", "SMS"],
      required: true,
    },
    subject: { type: String, trim: true, default: "" },
    body: {
      type: String,
      required: [true, "Message zaroori hai"],
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.Message || mongoose.model("Message", messageSchema);