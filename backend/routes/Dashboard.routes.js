const router = require("express").Router()
const c = require("../controllers/Dashboard.controllers.js")

router.get("/", c.getDashboard)
router.post("/:type", c.createRecord)
router.patch("/:type/:id", c.updateRecord)
router.delete("/:type/:id", c.deleteRecord)

module.exports = router