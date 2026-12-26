const mongoose = require("mongoose")

const STAGES = {
    "New Lead": 10,
    Qualified: 30,
    Proposal: 55,
    Negotiation: 75,
    Won: 100,
    Lost: 0,
}
const WORKSPACE_ID = "default"

const dealSchema = new mongoose.Schema(
    {
        account: { type: String, required: true, index: true },
        title: { type: String, required: [true, "Title is required"], trim: true, maxlength: 150 },
        company: { type: String, required: [true, "Company is required"], trim: true, maxlength: 150 },
        owner: { type: String, required: [true, "Owner is required"], trim: true, maxlength: 100 },
        source: { type: String, trim: true, default: "" },
        value: { type: Number, required: [true, "Value is required"], min: [0, "Value cannot be negative"] },
        closeDate: { type: String, trim: true, default: "" },
        stage: { type: String, enum: Object.keys(STAGES), default: "New Lead" },
        probability: { type: Number, default: STAGES["New Lead"], min: 0, max: 100 },
    },
    { timestamps: true }
)

dealSchema.set("toJSON", {
    versionKey: false,
    transform: (doc, ret) => {
        ret.id = ret._id.toString()
        delete ret._id
        delete ret.account
        return ret
    },
})

module.exports = {
    Deal: mongoose.models.Deal || mongoose.model("Deal", dealSchema),
    STAGES,
    WORKSPACE_ID,
}
