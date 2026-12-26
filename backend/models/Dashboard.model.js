const mongoose = require("mongoose")
const { Lead } = require("./Leads.models.js")
const { Deal } = require("./Deals.models.js")
const { Customer } = require("./Customers.models.js")

const make = (name, fields) =>
    mongoose.models[name] || mongoose.model(name, new mongoose.Schema(fields, { timestamps: true }))

const str = String
const num = { type: Number, default: 0, min: 0 }
const required = { type: String, required: true, trim: true }

module.exports = {
    leads: Lead,
    customers: Customer,
    deals: Deal,
    tasks: make("Task", { title: required, owner: str, priority: str, dueDate: str, time: str, status: str, done: { type: Boolean, default: false } }),
    followUps: make("FollowUp", { customerName: required, company: str, phone: str, type: { type: String }, dateTime: str, owner: str, status: str }),
    invoices: make("Invoice", { number: required, company: str, amount: num, paidAmount: num, balanceDue: Number, paidDate: str, status: { type: String, enum: ["Paid", "Unpaid", "Partial", "Overdue"], default: "Unpaid" } }),
    activities: make("Activity", { text: required, user: str, time: str }),
    products: make("Product", { name: required, unitsSold: num, revenue: num }),
    meetings: make("Meeting", { title: required, dateTime: str, owner: str }),
}