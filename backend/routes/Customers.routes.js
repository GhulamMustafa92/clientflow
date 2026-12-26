const router = require("express").Router()
const {
    getCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    addNote,
} = require("../controllers/Customers.controllers.js")

router.get("/", getCustomers)
router.post("/", createCustomer)
router.post("/:id/notes", addNote)
router.patch("/:id", updateCustomer)
router.delete("/:id", deleteCustomer)

module.exports = router
