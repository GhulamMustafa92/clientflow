const { Deal, STAGES, WORKSPACE_ID } = require("../models/Deals.models.js")

const allowedFields = ["title", "company", "owner", "source", "value", "closeDate", "stage"]
const workspaceFilter = {
    $or: [{ account: WORKSPACE_ID }, { account: { $exists: false } }],
}

const pick = (body = {}) => {
    const deal = Object.fromEntries(
        allowedFields
            .filter((key) => body[key] !== undefined)
            .map((key) => [key, body[key]])
    )

    if (Object.hasOwn(STAGES, deal.stage)) deal.probability = STAGES[deal.stage]
    return deal
}

const serialize = ({ _id, __v, account, ...deal }) => {
    if (deal.stage === "New") {
        deal.stage = "New Lead"
        deal.probability = STAGES["New Lead"]
    }
    return { ...deal, id: String(_id) }
}

const handle = (fn) => async (req, res) => {
    try {
        await fn(req, res)
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({ error: error.message })
        }
        console.error("Deals API error:", error.message)
        return res.status(500).json({ error: "Could not process deal request" })
    }
}

const getDeals = handle(async (req, res) => {
    const filter = { $and: [workspaceFilter] }
    const { search, stage } = req.query

    if (Object.hasOwn(STAGES, stage)) filter.stage = stage
    if (typeof search === "string" && search.trim()) {
        const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        const expression = new RegExp(escaped, "i")
        filter.$and.push({
            $or: [{ title: expression }, { company: expression }, { owner: expression }],
        })
    }

    const deals = await Deal.find(filter).sort({ createdAt: -1 }).lean()
    res.json(deals.map(serialize))
})

const createDeal = handle(async (req, res) => {
    const deal = await Deal.create({
        ...pick(req.body),
        account: WORKSPACE_ID,
    })
    res.status(201).json(serialize(deal.toObject()))
})

const updateDeal = handle(async (req, res) => {
    const updates = pick(req.body)
    if (!Object.keys(updates).length) {
        return res.status(400).json({ error: "At least one valid deal field is required" })
    }

    const deal = await Deal.findOneAndUpdate(
        { _id: req.params.id, ...workspaceFilter },
        { $set: { ...updates, account: WORKSPACE_ID } },
        { new: true, runValidators: true }
    )
    if (!deal) return res.status(404).json({ error: "Deal not found" })
    res.json(serialize(deal.toObject()))
})

const deleteDeal = handle(async (req, res) => {
    const deal = await Deal.findOneAndDelete({
        _id: req.params.id,
        ...workspaceFilter,
    })
    if (!deal) return res.status(404).json({ error: "Deal not found" })
    res.json({ message: "Deal deleted" })
})

module.exports = { getDeals, createDeal, updateDeal, deleteDeal }
