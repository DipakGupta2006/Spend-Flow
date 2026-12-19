import mongoose from "mongoose";

const userSchema = new mongoose.Schema(

    {
        username: {
            type: String,
            trim: true,
            required: true,
            unique: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true
        },

        password: {
            type: String,
            required: true
        },

        refreshToken: {
            type: String,
            default: ""
        }
    },

    { timestamps: true }

)

const userModel = mongoose.model("user", userSchema)


export default userModel