const Email = require("../models/Email.model");
const { pick, sendError } = require("../utils/helpers");

const FIELDS = ["subject", "audience", "status", "recipients", "opened", "clicked", "bounced", "sentDate", "sender", "body"];

const getEmails = async function (req, res) {
  try {
    res.json(await Email.find().sort({ createdAt: -1 }));
  } catch (error) {
    sendError(res, error);
  }
};

const createEmail = async function (req, res) {
  try {
    res.status(201).json(await Email.create(pick(req.body, FIELDS)));
  } catch (error) {
    sendError(res, error);
  }
};

const updateEmail = async function (req, res) {
  try {
    const item = await Email.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Record nahi mila" });
    item.set(pick(req.body, FIELDS));
    res.json(await item.save());
  } catch (error) {
    sendError(res, error);
  }
};

const deleteEmail = async function (req, res) {
  try {
    const item = await Email.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Record nahi mila" });
    res.json({ message: "Delete ho gaya", id: req.params.id });
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = { getEmails, createEmail, updateEmail, deleteEmail };
