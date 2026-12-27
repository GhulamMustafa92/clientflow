const mongoose = require("mongoose");

const meetingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Meeting title zaroori hai"],
      trim: true,
    },
    person: { type: String, trim: true, default: "" },
    date: {
      type: String, // YYYY-MM-DD
      required: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, "Date ka format ghalat hai"],
    },
    time: {
      type: String, // HH:mm
      required: true,
      match: [/^\d{2}:\d{2}$/, "Time ka format ghalat hai"],
    },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.Meeting || mongoose.model("Meeting", meetingSchema);