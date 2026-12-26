const { Customer, WORKSPACE_ID } = require("../models/Customers.models.js")

const allowedFields = ["name", "company", "email", "phone", "lastActivity"]
const workspaceFilter = {
    $or: [{ account: WORKSPACE_ID }, { account: { $exists: false } }],
}

const pick = (body = {}) =>
    Object.fromEntries(
        allowedFields
            .filter((key) => typeof body[key] === "string")
            .map((key) => [key, body[key]])
    )

const serialize = (customer) => {
    const source = typeof customer.toObject === "function" ? customer.toObject() : customer
    const { _id, __v, account, notes = [], ...fields } = source
    return {
        ...fields,
        id: String(_id),
        notes: notes.map(({ _id: noteId, __v: noteVersion, ...note }) => ({
            ...note,
            id: String(noteId),
        })),
    }
}

const handle = (fn) => async (req, res) => {
    try {
        await fn(req, res)
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({ error: error.message })
        }
        console.error("Customers API error:", error.message)
        return res.status(500).json({ error: "Could not process customer request" })
    }
}

const customerFilter = (id) => ({ _id: id, ...workspaceFilter })

const getCustomers = handle(async (req, res) => {
    const filter = { $and: [workspaceFilter] }
    const { search } = req.query

    if (typeof search === "string" && search.trim()) {
        const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        const expression = new RegExp(escaped, "i")
        filter.$and.push({
            $or: [
                { name: expression },
                { company: expression },
                { email: expression },
                { phone: expression },
            ],
        })
    }

    const customers = await Customer.find(filter).sort({ createdAt: -1 }).lean()
    res.json(customers.map(serialize))
})

const createCustomer = handle(async (req, res) => {
    const customer = await Customer.create({
        ...pick(req.body),
        account: WORKSPACE_ID,
        notes: [],
    })
    res.status(201).json(serialize(customer))
})

const updateCustomer = handle(async (req, res) => {
    const updates = pick(req.body)
    if (!Object.keys(updates).length) {
        return res.status(400).json({ error: "At least one valid customer field is required" })
    }

    const customer = await Customer.findOneAndUpdate(
        customerFilter(req.params.id),
        { $set: { ...updates, account: WORKSPACE_ID } },
        { new: true, runValidators: true }
    )
    if (!customer) return res.status(404).json({ error: "Customer not found" })
    res.json(serialize(customer))
})

const deleteCustomer = handle(async (req, res) => {
    const customer = await Customer.findOneAndDelete(customerFilter(req.params.id))
    if (!customer) return res.status(404).json({ error: "Customer not found" })
    res.json({ message: "Customer deleted" })
})

const addNote = handle(async (req, res) => {
    const text = typeof req.body?.text === "string" ? req.body.text.trim() : ""
    if (!text) return res.status(400).json({ error: "Note text is required" })
    if (text.length > 2000) return res.status(400).json({ error: "Note cannot exceed 2000 characters" })

    const customer = await Customer.findOneAndUpdate(
        customerFilter(req.params.id),
        { $push: { notes: { $each: [{ text }], $position: 0 } },
          $set: { account: WORKSPACE_ID } },
        { new: true, runValidators: true }
    )
    if (!customer) return res.status(404).json({ error: "Customer not found" })
    res.json(serialize(customer))
})

module.exports = { getCustomers, createCustomer, updateCustomer, deleteCustomer, addNote }
