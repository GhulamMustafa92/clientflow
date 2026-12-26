const { Lead, STATUSES, WORKSPACE_ID } = require("../models/Leads.models.js")

const allowedFields = ["name", "company", "email", "phone", "source", "status"]
const workspaceFilter = {
    $or: [{ owner: WORKSPACE_ID }, { owner: { $exists: false } }],
}

const pick = (body = {}) =>
    Object.fromEntries(
        allowedFields
            .filter((key) => typeof body[key] === "string")
            .map((key) => [key, body[key]])
    )

const serialize = ({ _id, __v, owner, ...lead }) => ({
    ...lead,
    id: String(_id),
})

const handle = (fn) => async (req, res) => {
    try {
        await fn(req, res)
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({ error: error.message })
        }
        console.error("Leads API error:", error.message)
        return res.status(500).json({ error: "Could not process lead request" })
    }
}

const getLeads = handle(async (req, res) => {
    const filter = { $and: [workspaceFilter] }
    const { search, status } = req.query

    if (STATUSES.includes(status)) filter.status = status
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

    const leads = await Lead.find(filter).sort({ createdAt: -1 }).lean()
    res.json(leads.map(serialize))
})

const createLead = handle(async (req, res) => {
    const lead = await Lead.create({
        ...pick(req.body),
        owner: WORKSPACE_ID,
    })
    res.status(201).json(serialize(lead.toObject()))
})

const updateLead = handle(async (req, res) => {
    const updates = pick(req.body)
    if (!Object.keys(updates).length) {
        return res.status(400).json({ error: "At least one valid lead field is required" })
    }

    const lead = await Lead.findOneAndUpdate(
        { _id: req.params.id, ...workspaceFilter },
        { $set: { ...updates, owner: WORKSPACE_ID } },
        { new: true, runValidators: true }
    )
    if (!lead) return res.status(404).json({ error: "Lead not found" })
    res.json(serialize(lead.toObject()))
})

const deleteLead = handle(async (req, res) => {
    const lead = await Lead.findOneAndDelete({
        _id: req.params.id,
        ...workspaceFilter,
    })
    if (!lead) return res.status(404).json({ error: "Lead not found" })
    res.json({ message: "Lead deleted" })
})

const getStats = handle(async (req, res) => {
    const rows = await Lead.aggregate([
        { $match: workspaceFilter },
        { $group: { _id: "$status", count: { $sum: 1 } } },
    ])
    const byStatus = Object.fromEntries(
        STATUSES.map((status) => [status, rows.find((row) => row._id === status)?.count || 0])
    )

    res.json({
        total: rows.reduce((total, row) => total + row.count, 0),
        byStatus,
    })
})

module.exports = { getLeads, createLead, updateLead, deleteLead, getStats }
