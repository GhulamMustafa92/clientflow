const Profile = require("../models/Profile.model");
const { pick, sendError } = require("../utils/helpers");

// role aur sales numbers user khud nahi badal sakta
const FIELDS = [
  "fullName", "jobTitle", "email", "phone", "department", "company", "location",
  "website", "bio", "avatarUrl", "signature", "timezone", "language", "monthlyTarget",
  "emailNotifications", "taskReminders", "dealUpdates", "weeklyDigest", "loginAlerts",
];

async function findMine(userId) {
  return (await Profile.findOne({ userId })) || new Profile({ userId });
}

function getUserId(req) {
  return String(req.user && (req.user.id || req.user._id) || "workspace");
}

const getProfile = async function (req, res) {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ message: "Login karein" });
    res.json(await findMine(userId));
  } catch (error) {
    sendError(res, error);
  }
};

const saveProfile = async function (req, res) {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ message: "Login karein" });
    const profile = await findMine(userId);
    profile.set(pick(req.body, FIELDS));
    res.json(await profile.save());
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = { getProfile, saveProfile };
