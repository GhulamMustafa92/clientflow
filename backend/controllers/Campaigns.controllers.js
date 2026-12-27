const Campaign = require("../models/Campaign.model");
const { pick, sendError } = require("../utils/helpers");

const FIELDS = ["name", "channel", "status", "budget", "spent", "leads", "conversions", "revenue", "startDate", "endDate", "owner", "notes"];

const getCampaigns = async function (req, res) {
  try {
    res.json(await Campaign.find().sort({ createdAt: -1 }));
  } catch (error) {
    sendError(res, error);
  }
};

const createCampaign = async function (req, res) {
  try {
    res.status(201).json(await Campaign.create(pick(req.body, FIELDS)));
  } catch (error) {
    sendError(res, error);
  }
};

const updateCampaign = async function (req, res) {
  try {
    const item = await Campaign.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Record nahi mila" });
    item.set(pick(req.body, FIELDS));
    res.json(await item.save());
  } catch (error) {
    sendError(res, error);
  }
};

const deleteCampaign = async function (req, res) {
  try {
    const item = await Campaign.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Record nahi mila" });
    res.json({ message: "Delete ho gaya", id: req.params.id });
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = { getCampaigns, createCampaign, updateCampaign, deleteCampaign };
