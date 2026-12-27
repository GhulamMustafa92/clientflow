const express = require("express");
const c = require("../controllers/Tickets.controllers");

const router = express.Router();

router.get("/", c.getAll);
router.post("/", c.create);
router.patch("/:id", c.changeStatus);

module.exports = router;
