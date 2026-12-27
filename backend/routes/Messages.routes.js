const express = require("express");
const controller = require("../controllers/Messages.controllers");

const router = express.Router();

router.get("/", controller.getMessages);
router.post("/", controller.createMessage);
router.delete("/:id", controller.deleteMessage);

module.exports = router;