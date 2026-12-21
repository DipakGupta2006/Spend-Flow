import mongoose from "mongoose"

const categorySchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true,
        },

        name: {
            type: String,
            required: true,
            trim: true,
        },

        type: {
            type: String,
            enum: ["income", "expense"],
            required: true,
        },

        icon: {
            type: String,
            trim: true,
            default: "tag",
        },

        color: {
            type: String,
            trim: true,
            default: "#6366f1",
        },
    },
    {
        timestamps: true,
    }
)

categorySchema.index({ user: 1, name: 1 }, { unique: true })

const categoryModel = mongoose.model("category", categorySchema)

export default categoryModel