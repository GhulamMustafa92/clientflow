const Role = require("../models/Role.model");
const TeamMember = require("../models/TeamMember.model");
const crud = require("../utils/crud");
const { sendError } = require("../utils/helpers");

const base = crud(Role, ["name", "description", "permissions"]);

// har role ke saath members ki ginti
const getAll = async function (req, res) {
  try {
    const roles = await Role.find().sort({ createdAt: 1 });
    const members = await TeamMember.find().select("role");
    res.json(
      roles.map(function (role) {
        const count = members.filter((m) => m.role === role.name).length;
        return Object.assign(role.toJSON(), { membersCount: count });
      })
    );
  } catch (error) {
    sendError(res, error);
  }
};

const remove = async function (req, res) {
  try {
    const role = await Role.findById(req.params.id);
    if (!role) return res.status(404).json({ message: "Role nahi mila" });
    if (role.isSystem) return res.status(400).json({ message: "System role delete nahi hota" });
    if (await TeamMember.exists({ role: role.name })) {
      return res.status(400).json({ message: "Is role mein members hain" });
    }
    await role.deleteOne();
    res.json({ message: "Role delete ho gaya", id: req.params.id });
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = { getAll, create: base.create, update: base.update, remove };
