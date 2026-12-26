const mongoose = require("mongoose")

const STATUSES = ["New", "Contacted", "Proposal", "Won", "Lost"]
const WORKSPACE_ID = "default"

const leadSchema = new mongoose.Schema(
    {
        owner: { type: String, required: true, index: true },
        name: { type: String, required: [true, "Name is required"], trim: true, maxlength: 100 },
        company: { type: String, trim: true, default: "" },
        email: { type: String, required: [true, "Email is required"], trim: true, lowercase: true, match: [/^\S+@\S+\.\S+$/, "Enter a valid email"] },
        phone: { type: String, required: [true, "Phone is required"], trim: true, maxlength: 30 },
        source: { type: String, trim: true, default: "" },
        status: { type: String, enum: STATUSES, default: "New" },
    },
    { timestamps: true }
)

leadSchema.set("toJSON", {
    versionKey: false,
    transform: (doc, ret) => {
        ret.id = ret._id.toString()
        delete ret._id
        delete ret.owner
        return ret
    },
})

module.exports = {
    Lead: mongoose.models.Lead || mongoose.model("Lead", leadSchema),
    STATUSES,
    WORKSPACE_ID,
}
