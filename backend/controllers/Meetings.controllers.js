const mongoose = require("mongoose");
const Meeting = require("../models/Meeting.model");

const getMeetings = async function (req, res) {
  try {
    const meetings = await Meeting.find().sort({ date: 1, time: 1 });
    res.json(meetings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Meetings load nahi ho sakin" });
  }
};

const createMeeting = async function (req, res) {
  try {
    const meeting = await Meeting.create({
      title: req.body.title,
      person: req.body.person,
      date: req.body.date,
      time: req.body.time,
    });
    res.status(201).json(meeting);
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    console.error(error);
    res.status(500).json({ message: "Meeting save nahi ho saki" });
  }
};

const deleteMeeting = async function (req, res) {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid id" });
    }
    const meeting = await Meeting.findByIdAndDelete(id);
    if (!meeting) {
      return res.status(404).json({ message: "Meeting nahi mili" });
    }
    res.json({ message: "Meeting delete ho gayi", id: id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Meeting delete nahi ho saki" });
  }
};

module.exports = { getMeetings, createMeeting, deleteMeeting };