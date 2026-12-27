const express = require("express");
const controller = require("../controllers/Activities.controllers");

const router = express.Router();

router.get("/", controller.getActivities);
router.post("/", controller.createActivity);
router.delete("/:id", controller.deleteActivity);

module.exports = router;