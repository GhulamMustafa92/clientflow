const Setting = require("../models/Setting.model");
const { pick, sendError } = require("../utils/helpers");

const FIELDS = [
  "companyName", "supportEmail", "website", "timezone", "currency", "target", "taxRate",
  "invoicePrefix", "emailAlerts", "overdueAlerts", "dailyDigest", "twoFactorAuth", "sessionTimeout",
];

async function findSettings() {
  return (await Setting.findOne({ key: "main" })) || new Setting();
}

const getSettings = async function (req, res) {
  try {
    res.json(await findSettings());
  } catch (error) {
    sendError(res, error);
  }
};

const saveSettings = async function (req, res) {
  try {
    const settings = await findSettings();
    settings.set(pick(req.body, FIELDS));
    res.json(await settings.save());
  } catch (error) {
    sendError(res, error);
  }
};

const resetSettings = async function (req, res) {
  try {
    await Setting.deleteOne({ key: "main" });
    res.json(await Setting.create({}));
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = { getSettings, saveSettings, resetSettings };
