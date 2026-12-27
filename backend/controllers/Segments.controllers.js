const Segment = require("../models/Segment.model");
const { pick, sendError } = require("../utils/helpers");

const FIELDS = ["name", "description", "type", "status", "criteria", "customerCount", "avgValue", "owner", "color"];

const getSegments = async function (req, res) {
  try {
    res.json(await Segment.find().sort({ createdAt: -1 }));
  } catch (error) {
    sendError(res, error);
  }
};

const createSegment = async function (req, res) {
  try {
    res.status(201).json(await Segment.create(pick(req.body, FIELDS)));
  } catch (error) {
    sendError(res, error);
  }
};

const updateSegment = async function (req, res) {
  try {
    const item = await Segment.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Record nahi mila" });
    item.set(pick(req.body, FIELDS));
    res.json(await item.save());
  } catch (error) {
    sendError(res, error);
  }
};

const deleteSegment = async function (req, res) {
  try {
    const item = await Segment.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Record nahi mila" });
    res.json({ message: "Delete ho gaya", id: req.params.id });
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = { getSegments, createSegment, updateSegment, deleteSegment };
