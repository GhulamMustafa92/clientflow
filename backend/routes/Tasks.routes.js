const express = require("express");
const controller = require("../controllers/Tasks.controllers");

const router = express.Router();

router.get("/", controller.getTasks);
router.post("/", controller.createTask);
router.patch("/:id", controller.updateTask);
router.delete("/:id", controller.deleteTask);

module.exports = router;
