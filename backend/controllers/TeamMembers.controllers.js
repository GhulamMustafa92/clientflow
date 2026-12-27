const TeamMember = require("../models/TeamMember.model");
const crud = require("../utils/crud");

module.exports = crud(TeamMember, [
  "name", "email", "phone", "role", "department", "status", "target", "revenue", "dealsWon",
]);
