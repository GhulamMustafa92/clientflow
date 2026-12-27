const Ticket = require("../models/Ticket.model");
const { pick, sendError } = require("../utils/helpers");

const getAll = async function (req, res) {
  try {
    res.json(await Ticket.find().sort({ createdAt: -1 }));
  } catch (error) {
    sendError(res, error);
  }
};

const create = async function (req, res) {
  try {
    const data = pick(req.body, ["subject", "category", "priority", "requester", "message"]);
    data.ticketNo = "TKT-" + Date.now().toString(36).toUpperCase();
    res.status(201).json(await Ticket.create(data));
  } catch (error) {
    sendError(res, error);
  }
};

const changeStatus = async function (req, res) {
  try {
    const ticket = await Ticket.findOne({ ticketNo: req.params.id });
    if (!ticket) return res.status(404).json({ message: "Ticket nahi mila" });
    ticket.status = req.body.status;
    res.json(await ticket.save());
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = { getAll, create, changeStatus };
