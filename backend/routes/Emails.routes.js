const express = require("express");
const controller = require("../controllers/Emails.controllers");

const router = express.Router();

router.get("/", controller.getEmails);
router.post("/", controller.createEmail);
router.patch("/:id", controller.updateEmail);
router.delete("/:id", controller.deleteEmail);

module.exports = router;
