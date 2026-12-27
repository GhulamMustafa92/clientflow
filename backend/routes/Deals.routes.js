const express = require("express");
const controller = require("../controllers/Deals.controllers");

const router = express.Router();

router.get("/", controller.getDeals);
router.post("/", controller.createDeal);
router.patch("/:id", controller.updateDeal);
router.delete("/:id", controller.deleteDeal);

module.exports = router;