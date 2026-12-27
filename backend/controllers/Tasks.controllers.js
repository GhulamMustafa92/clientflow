const Task = require("../models/Task.model");

function pickFields(body) {
  const data = {};
  ["title", "date", "time", "priority", "done"].forEach(function (key) {
    if (body[key] !== undefined) data[key] = body[key];
  });
  return data;
}

function sendError(res, error) {
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: error.message });
  }
  console.error(error);
  res.status(500).json({ message: "Server error" });
}

const getTasks = async function (req, res) {
  try {
    res.json(await Task.find().sort({ createdAt: -1 }));
  } catch (error) {
    sendError(res, error);
  }
};

const createTask = async function (req, res) {
  try {
    res.status(201).json(await Task.create(pickFields(req.body)));
  } catch (error) {
    sendError(res, error);
  }
};

const updateTask = async function (req, res) {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, pickFields(req.body), {
      new: true,
      runValidators: true,
    });
    if (!task) return res.status(404).json({ message: "Task nahi mila" });
    res.json(task);
  } catch (error) {
    sendError(res, error);
  }
};

const deleteTask = async function (req, res) {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: "Task nahi mila" });
    res.json({ message: "Task delete ho gaya", id: req.params.id });
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = { getTasks, createTask, updateTask, deleteTask };