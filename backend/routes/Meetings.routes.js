const express = require("express");
const controller = require("../controllers/Meetings.controllers");

const router = express.Router();

router.get("/", controller.getMeetings);
router.post("/", controller.createMeeting);
router.delete("/:id", controller.deleteMeeting);

module.exports = router;