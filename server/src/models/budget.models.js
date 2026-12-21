import mongoose from "mongoose"

const budgetSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true,
        },

        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "category",
            required: true,
        },

        month: {
            type: String,
            required: true,
            trim: true,
            match: /^\d{4}-(0[1-9]|1[0-2])$/,
        },

        limit: {
            type: Number,
            required: true,
            min: 1,
        },
    },
    {
        timestamps: true,
    }
)

budgetSchema.index({ user: 1, category: 1, month: 1 }, { unique: true })

const budgetModel = mongoose.model("budget", budgetSchema)

export default budgetModel