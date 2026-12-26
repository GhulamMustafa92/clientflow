const router = require("express").Router()
const { getDeals, createDeal, updateDeal, deleteDeal } = require("../controllers/Deals.controllers.js")

router.get("/", getDeals)
router.post("/", createDeal)
router.patch("/:id", updateDeal)
router.delete("/:id", deleteDeal)

module.exports = router
