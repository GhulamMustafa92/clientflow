const express = require("express");
const controller = require("../controllers/Invoices.controllers");

const router = express.Router();

router.get("/", controller.getInvoices);
router.post("/", controller.createInvoice);
router.patch("/:id", controller.updateInvoice);
router.delete("/:id", controller.deleteInvoice);

module.exports = router;
