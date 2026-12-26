const router = require("express").Router()
const {
    getLeads,
    createLead,
    updateLead,
    deleteLead,
    getStats,
} = require("../controllers/Leads.controllers.js")

router.get("/stats", getStats)
router.get("/", getLeads)
router.post("/", createLead)
router.patch("/:id", updateLead)
router.delete("/:id", deleteLead)

module.exports = router
