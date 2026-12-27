const express = require("express");
const c = require("../controllers/Settings.controllers");

const router = express.Router();

router.get("/", c.getSettings);
router.put("/", c.saveSettings);
router.post("/reset", c.resetSettings);

module.exports = router;
