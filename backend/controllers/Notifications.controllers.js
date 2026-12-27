const Notification = require("../models/Notification.model");
const crud = require("../utils/crud");
const { sendError } = require("../utils/helpers");

const base = crud(Notification, ["read"]);
const createBase = crud(Notification, ["title", "message", "category", "priority", "route"]);

const readAll = async function (req, res) {
  try {
    await Notification.updateMany({ read: false }, { read: true });
    res.json({ message: "Sab read ho gayin" });
  } catch (error) {
    sendError(res, error);
  }
};

const clearRead = async function (req, res) {
  try {
    await Notification.deleteMany({ read: true });
    res.json({ message: "Read notifications delete ho gayin" });
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = {
  getAll: base.getAll,
  create: createBase.create,
  update: base.update,
  remove: base.remove,
  readAll,
  clearRead,
};
