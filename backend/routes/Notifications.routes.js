const express = require("express");
const c = require("../controllers/Notifications.controllers");

const router = express.Router();

router.get("/", c.getAll);
router.post("/", c.create);
router.patch("/read-all", c.readAll); // "/:id" se pehle
router.delete("/read", c.clearRead);
router.patch("/:id", c.update);
router.delete("/:id", c.remove);

module.exports = router;
