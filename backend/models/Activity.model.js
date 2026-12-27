const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["Call", "Email", "Meeting", "Note"],
      default: "Note",
    },
    text: {
      type: String,
      required: [true, "Activity text zaroori hai"],
      trim: true,
      maxlength: 1000,
    },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.Activity || mongoose.model("Activity", activitySchema);