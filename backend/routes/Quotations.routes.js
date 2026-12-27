const express = require("express");
const controller = require("../controllers/Quotations.controllers");

const router = express.Router();

router.get("/", controller.getQuotations);
router.post("/", controller.createQuotation);
router.patch("/:id", controller.updateQuotation);
router.patch("/:id/status", controller.changeStatus);
router.post("/:id/convert", controller.convertToInvoice);
router.delete("/:id", controller.deleteQuotation);

module.exports = router;
