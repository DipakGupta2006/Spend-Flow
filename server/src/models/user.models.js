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
        },

        resetOtpHash: {
            type: String,
            default: "",
            select: false
        },

        resetOtpExpires: {
            type: Date,
            default: null,
            select: false
        },

        resetOtpAttempts: {
            type: Number,
            default: 0,
            select: false
        },

        resetOtpLastSentAt: {
            type: Date,
            default: null,
            select: false
        },

        resetTokenHash: {
            type: String,
            default: "",
            select: false
        },

        resetTokenExpires: {
            type: Date,
            default: null,
            select: false
        }
    },

    { timestamps: true }

)

const userModel = mongoose.model("user", userSchema)


export default userModel