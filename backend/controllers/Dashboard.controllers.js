const models = require("../models/Dashboard.model.js")

const clean = ({ _id, __v, ...doc }, type) => {
    if (type === "leads") delete doc.owner
    if (type === "deals") {
        delete doc.account
        if (doc.stage === "New") {
            doc.stage = "New Lead"
            doc.probability = 10
        }
    }
    if (type === "customers") {
        delete doc.account
        doc.notes = (doc.notes || []).map(({ _id, __v, ...note }) => ({
            ...note,
            id: String(_id),
        }))
    }
    return { ...doc, id: String(_id) }
}

// Last 6 months for the revenue charts
const monthlyRevenue = (deals, invoices) => {
    const now = new Date()
    return Array.from({ length: 6 }, (_, i) => {
        const start = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1)
        const inMonth = (value) => {
            const d = new Date(value)
            return d.getFullYear() === start.getFullYear() && d.getMonth() === start.getMonth()
        }
        const closed = deals.filter((d) => inMonth(d.closeDate || d.updatedAt))
        const won = closed.filter((d) => d.stage === "Won")
        const wonValue = won.reduce((t, d) => t + d.value, 0)
        const collected = invoices
            .filter((inv) => inMonth(inv.paidDate || inv.updatedAt))
            .reduce((t, inv) => t + (inv.status === "Paid" ? inv.paidAmount || inv.amount : inv.paidAmount), 0)

        return {
            month: start.toLocaleString("en-US", { month: "short" }),
            date: start.toISOString(),
            year: start.getFullYear(),
            won: wonValue,
            sales: wonValue,
            collected,
            wonDeals: won.length,
            lostDeals: closed.filter((d) => d.stage === "Lost").length,
        }
    })
}

const getDashboard = async (req, res) => {
    try {
        const keys = Object.keys(models)
        const results = await Promise.all(keys.map((key) => models[key].find().sort({ createdAt: -1 }).lean()))
        const data = Object.fromEntries(keys.map((key, i) => [key, results[i].map((doc) => clean(doc, key))]))
        data.revenue = monthlyRevenue(data.deals, data.invoices)
        res.json(data)
    } catch (err) {
        console.error("Dashboard error:", err.message)
        res.status(500).json({ error: "Could not load dashboard" })
    }
}

// Create, update and delete for every type, e.g. /api/dashboard/deals
const handle = (action) => async (req, res) => {
    const { type, id } = req.params
    if (!Object.hasOwn(models, type)) return res.status(404).json({ error: "Unknown type" })
    if (type === "leads" || type === "deals" || type === "customers") {
        return res.status(404).json({ error: `Use the /api/${type} endpoint` })
    }

    try {
        const Model = models[type]
        let doc
        if (action === "create") doc = await Model.create(req.body)
        if (action === "update") doc = await Model.findByIdAndUpdate(id, req.body, { new: true, runValidators: true })
        if (action === "remove") doc = await Model.findByIdAndDelete(id)
        if (!doc) return res.status(404).json({ error: "Record not found" })
        res.status(action === "create" ? 201 : 200).json(clean(doc.toObject(), type))
    } catch (err) {
        res.status(400).json({ error: err.message })
    }
}

module.exports = {
    getDashboard,
    createRecord: handle("create"),
    updateRecord: handle("update"),
    deleteRecord: handle("remove"),
}