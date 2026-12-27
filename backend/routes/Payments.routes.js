const express = require("express");
const controller = require("../controllers/Payments.controllers");

const router = express.Router();

router.get("/invoices", controller.getInvoices);
router.get("/", controller.getInvoices);
router.post("/", controller.addPayment);

module.exports = router;
