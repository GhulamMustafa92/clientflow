const express = require("express");
const c = require("../controllers/Profile.controllers");

const router = express.Router();

router.get("/", c.getProfile);
router.put("/", c.saveProfile);

module.exports = router;
