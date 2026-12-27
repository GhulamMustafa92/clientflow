const express = require("express");
const controller = require("../controllers/Campaigns.controllers");

const router = express.Router();

router.get("/", controller.getCampaigns);
router.post("/", controller.createCampaign);
router.patch("/:id", controller.updateCampaign);
router.delete("/:id", controller.deleteCampaign);

module.exports = router;
