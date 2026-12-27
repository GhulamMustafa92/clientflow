const express = require("express");
const controller = require("../controllers/Segments.controllers");

const router = express.Router();

router.get("/", controller.getSegments);
router.post("/", controller.createSegment);
router.patch("/:id", controller.updateSegment);
router.delete("/:id", controller.deleteSegment);

module.exports = router;
