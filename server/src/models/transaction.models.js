import mongoose from "mongoose"

const transactionSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true,
        },

        type: {
            type: String,
            enum: ["income", "expense"],
            required: true,
        },

        amount: {
            type: Number,
            required: true,
            min: 1,
        },

        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "category",
            required: true,
        },

        date: {
            type: Date,
            required: true,
            default: Date.now,
        },

        note: {
            type: String,
            trim: true,
            default: "",
        },

        paymentMethod: {
            type: String,
            enum: ["cash", "upi", "card", "bank"],
            required: true,
        },
    },
    {
        timestamps: true,
    }
)

transactionSchema.index({ user: 1, date: -1 })

const transactionModel = mongoose.model("transaction", transactionSchema)

export default transactionModel