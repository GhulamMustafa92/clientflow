const express = require("express");
const controller = require("../controllers/Products.controllers");

const router = express.Router();

router.get("/", controller.getProducts);
router.post("/", controller.createProduct);
router.patch("/:id", controller.updateProduct);
router.delete("/:id", controller.deleteProduct);

module.exports = router;
