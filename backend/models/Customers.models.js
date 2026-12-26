const mongoose = require("mongoose")

const WORKSPACE_ID = "default"

const required = (label, max) => ({
    type: String,
    required: [true, `${label} is required`],
    trim: true,
    maxlength: max,
})

const noteSchema = new mongoose.Schema(
    {
        text: { type: String, required: [true, "Note text is required"], trim: true, maxlength: 2000 },
        date: { type: Date, default: Date.now },
    },
    { timestamps: false }
)

const customerSchema = new mongoose.Schema(
    {
        account: { type: String, required: true, index: true },
        name: required("Name", 100),
        company: required("Company", 150),
        email: {
            ...required("Email", 150),
            lowercase: true,
            match: [/^\S+@\S+\.\S+$/, "Enter a valid email"],
        },
        phone: required("Phone", 30),
        lastActivity: { type: String, trim: true, default: "" },
        notes: [noteSchema],
    },
    { timestamps: true }
)

module.exports = {
    Customer: mongoose.models.Customer || mongoose.model("Customer", customerSchema),
    WORKSPACE_ID,
}
