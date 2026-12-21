import userModel from "../models/user.models.js";
import config from "../config/config.js";
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import generateTokenUtils from "../utils/token.js"
import emailUtils from "../utils/email.js"
import crypto from "crypto"


const isProduction = process.env.NODE_ENV === "production"

const cookieBase = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
}


const hashValue = (value) => {
    return crypto.createHash("sha256").update(value).digest("hex")
}

const hashesMatch = (a, b) => {
    const bufA = Buffer.from(a)
    const bufB = Buffer.from(b)

    if (bufA.length !== bufB.length) {
        return false
    }

    return crypto.timingSafeEqual(bufA, bufB)
}


const registerUser = (async (req, res) => {

    try {
        const { username, email, password, confirmPassword } = req.body

        if (!username || !email || !password || !confirmPassword) {
            return res.status(400).json({
                message: "All fields are required"
            })
        }

        const normalizedUsername = username.trim()
        const normalizedEmail = email.trim().toLowerCase()

        if (!normalizedUsername || !normalizedEmail) {
            return res.status(400).json({
                message: "All fields are required"
            })
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({ message: "Please enter a valid email address" })
        }

        if (password !== confirmPassword) {
            return res.status(400).json({ message: "Passwords do not match" })
        }

        const isUserAlreadyExist = await userModel.findOne({
            $or: [
                { username: normalizedUsername },
                { email: normalizedEmail }
            ]
        })

        if (isUserAlreadyExist) {
            return res.status(409).json({
                message: "User already exists with this email or username"
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        const user = await userModel.create({
            username: normalizedUsername,
            email: normalizedEmail,
            password: hashedPassword
        })

        return res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        })

    } catch (error) {
        console.error("Error registering user:", error)

        return res.status(500).json({
            message: "Internal server error"
        })
    }

})


const loginUser = (async (req, res) => {

    try {

        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            })
        }

        const normalizedEmail = email.trim().toLowerCase()

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({ message: "Please enter a valid email address" })
        }

        const user = await userModel.findOne({ email: normalizedEmail })

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            })
        }

        const isPasswordMatch = await bcrypt.compare(password, user.password)

        if (!isPasswordMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            })
        }

        const accessToken = generateTokenUtils.generateAccessToken(user._id)
        const refreshToken = generateTokenUtils.generateRefreshToken(user._id)

        user.refreshToken = refreshToken
        await user.save()

        res.cookie("refreshToken", refreshToken, {
            ...cookieBase,
            maxAge: 7 * 24 * 60 * 60 * 1000,
        })

        return res.status(200).json({
            message: "Login successful",
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            },
            accessToken
        })

    } catch (error) {
        console.error("Error logging in user:", error)

        return res.status(500).json({
            message: "Internal server error"
        })
    }

})

const getMe = async (req, res) => {
    return res.status(200).json({
        message: "Fetched",
        user: req.user
    })
}


const refreshToken = (async (req, res) => {

    try {
        const token = req.cookies.refreshToken

        if (!token) {
            return res.status(401).json({
                message: "Refresh token missing"
            })
        }

        const decoded = jwt.verify(token, config.REFRESH_TOKEN_SECRET)

        const user = await userModel.findById(decoded.id)

        if (!user || user.refreshToken !== token) {
            return res.status(403).json({
                message: "Invalid refresh token"
            })
        }

        const accessToken = generateTokenUtils.generateAccessToken(user._id)
        const newRefreshToken = generateTokenUtils.generateRefreshToken(user._id);

        user.refreshToken = newRefreshToken;
        await user.save();

        res.cookie("refreshToken", newRefreshToken, {
            ...cookieBase,
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return res.status(200).json({
            message: "fetched",
            accessToken
        })

    }
    catch (error) {
        return res.status(403).json({
            message: "Invalid refresh token"
        })
    }
})

const logoutUser = (async (req, res) => {

    try {

        const token = req.cookies.refreshToken

        if (token) {
            await userModel.updateOne(
                {
                    refreshToken: token
                },
                {
                    refreshToken: ""
                }
            )
        }

        res.clearCookie("refreshToken", cookieBase)
        return res.status(200).json({
            message: "Logout Successfully"
        })

    }
    catch (error) {
        console.error("Logout error ", error.message);
        return res.status(500).json({ message: "Server error" })
    }

})


const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body

        if (!email) {
            return res.status(400).json({ message: "Email is required" })
        }

        const normalizedEmail = email.trim().toLowerCase()

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({ message: "Please enter a valid email address" })
        }

        const user = await userModel
            .findOne({ email: normalizedEmail })
            .select("+resetOtpLastSentAt")

        if (!user) {
            return res.status(200).json({
                message: "If this email is registered, an OTP has been sent"
            })
        }

        const cooldownMs = 60 * 1000
        if (user.resetOtpLastSentAt && Date.now() - user.resetOtpLastSentAt.getTime() < cooldownMs) {
            const waitSeconds = Math.ceil(
                (cooldownMs - (Date.now() - user.resetOtpLastSentAt.getTime())) / 1000
            )
            return res.status(429).json({
                message: `Please wait ${waitSeconds} seconds before requesting another OTP`
            })
        }

        const otp = crypto.randomInt(100000, 1000000).toString()

        user.resetOtpHash = hashValue(otp)
        user.resetOtpExpires = new Date(Date.now() + 10 * 60 * 1000)
        user.resetOtpAttempts = 0
        user.resetOtpLastSentAt = new Date()
        user.resetTokenHash = ""
        user.resetTokenExpires = null
        await user.save()

        try {
            await emailUtils.sendPasswordResetOtpEmail(normalizedEmail, otp)
        } catch (mailError) {
            user.resetOtpHash = ""
            user.resetOtpExpires = null
            user.resetOtpAttempts = 0
            user.resetOtpLastSentAt = null
            await user.save()

            console.error("Error sending OTP email:", mailError)
            return res.status(500).json({
                message: "Failed to send OTP email. Please try again later"
            })
        }

        return res.status(200).json({
            message: "If this email is registered, an OTP has been sent"
        })
    } catch (error) {
        console.error("Error in forgotPassword:", error)
        return res.status(500).json({ message: "Internal server error" })
    }
}


const verifyResetOtp = async (req, res) => {
    try {
        const { email, otp } = req.body

        if (!email || !otp) {
            return res.status(400).json({ message: "Email and OTP are required" })
        }

        const normalizedEmail = email.trim().toLowerCase()
        const normalizedOtp = String(otp).trim()

        if (!/^\d{6}$/.test(normalizedOtp)) {
            return res.status(400).json({ message: "Please enter a valid 6-digit OTP" })
        }

        const user = await userModel
            .findOne({ email: normalizedEmail })
            .select("+resetOtpHash +resetOtpExpires +resetOtpAttempts")

        if (!user || !user.resetOtpHash || !user.resetOtpExpires) {
            return res.status(400).json({ message: "Invalid or expired OTP" })
        }

        if (user.resetOtpExpires.getTime() < Date.now()) {
            user.resetOtpHash = ""
            user.resetOtpExpires = null
            user.resetOtpAttempts = 0
            await user.save()

            return res.status(400).json({ message: "OTP has expired. Please request a new one" })
        }

        if (user.resetOtpAttempts >= 5) {
            user.resetOtpHash = ""
            user.resetOtpExpires = null
            user.resetOtpAttempts = 0
            await user.save()

            return res.status(429).json({
                message: "Too many invalid attempts. Please request a new OTP"
            })
        }

        const isOtpValid = hashesMatch(hashValue(normalizedOtp), user.resetOtpHash)

        if (!isOtpValid) {
            user.resetOtpAttempts += 1

            if (user.resetOtpAttempts >= 5) {
                user.resetOtpHash = ""
                user.resetOtpExpires = null
                user.resetOtpAttempts = 0
                await user.save()

                return res.status(429).json({
                    message: "Too many invalid attempts. Please request a new OTP"
                })
            }

            await user.save()
            return res.status(400).json({ message: "Invalid OTP" })
        }

        const resetToken = crypto.randomBytes(32).toString("hex")

        user.resetOtpHash = ""
        user.resetOtpExpires = null
        user.resetOtpAttempts = 0
        user.resetTokenHash = hashValue(resetToken)
        user.resetTokenExpires = new Date(Date.now() + 10 * 60 * 1000)
        await user.save()

        return res.status(200).json({
            message: "OTP verified successfully",
            resetToken
        })
    } catch (error) {
        console.error("Error in verifyResetOtp:", error)
        return res.status(500).json({ message: "Internal server error" })
    }
}


const resetPassword = async (req, res) => {
    try {
        const { resetToken, newPassword, confirmPassword } = req.body

        if (!resetToken || !newPassword || !confirmPassword) {
            return res.status(400).json({ message: "All fields are required" })
        }

        if (typeof resetToken !== "string") {
            return res.status(400).json({ message: "Invalid reset token" })
        }

        // if (newPassword.length < 6) {
        //     return res.status(400).json({ message: "Password must be at least 6 characters" })
        // }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({ message: "Passwords do not match" })
        }

        const user = await userModel
            .findOne({
                resetTokenHash: hashValue(resetToken.trim()),
                resetTokenExpires: { $gt: new Date() }
            })
            .select("+resetTokenHash +resetTokenExpires")

        if (!user) {
            return res.status(400).json({ message: "Invalid or expired reset token" })
        }

        user.password = await bcrypt.hash(newPassword, 10)
        user.resetTokenHash = ""
        user.resetTokenExpires = null
        user.resetOtpHash = ""
        user.resetOtpExpires = null
        user.resetOtpAttempts = 0
        user.resetOtpLastSentAt = null
        user.refreshToken = ""
        await user.save()

        res.clearCookie("refreshToken", cookieBase)

        return res.status(200).json({
            message: "Password reset successfully. Please login again."
        })
    } catch (error) {
        console.error("Error in resetPassword:", error)
        return res.status(500).json({ message: "Internal server error" })
    }
}


export default {
    registerUser,
    loginUser,
    getMe,
    refreshToken,
    logoutUser,
    forgotPassword,
    verifyResetOtp,
    resetPassword
}