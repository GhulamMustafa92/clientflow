const express = require("express");
const controller = require("../controllers/Contacts.controllers");

const router = express.Router();

router.get("/", controller.getContacts);
router.post("/", controller.createContact);
router.patch("/:id", controller.updateContact);
router.delete("/:id", controller.deleteContact);

module.exports = router;
