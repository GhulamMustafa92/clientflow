const express = require("express");
const c = require("../controllers/TeamMembers.controllers");

const router = express.Router();

router.get("/", c.getAll);
router.post("/", c.create);
router.patch("/:id", c.update);
router.delete("/:id", c.remove);

module.exports = router;
