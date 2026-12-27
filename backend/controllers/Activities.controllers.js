const mongoose = require("mongoose");
const Activity = require("../models/Activity.model");

const getActivities = async function (req, res) {
  try {
    const activities = await Activity.find().sort({ createdAt: -1 });
    res.json(activities);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Activities load nahi ho sakin" });
  }
};

const createActivity = async function (req, res) {
  try {
    const activity = await Activity.create({
      type: req.body.type,
      text: req.body.text,
    });
    res.status(201).json(activity);
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    console.error(error);
    res.status(500).json({ message: "Activity save nahi ho saki" });
  }
};

const deleteActivity = async function (req, res) {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid id" });
    }
    const activity = await Activity.findByIdAndDelete(id);
    if (!activity) {
      return res.status(404).json({ message: "Activity nahi mili" });
    }
    res.json({ message: "Activity delete ho gayi", id: id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Activity delete nahi ho saki" });
  }
};

module.exports = { getActivities, createActivity, deleteActivity };