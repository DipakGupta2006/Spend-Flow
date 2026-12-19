import userModel from "../models/user.models.js";
import config from "../config/config.js";
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import generateTokenUtils from "../utils/token.js"
import emailUtils from "../utils/email.js"


const isProduction = process.env.NODE_ENV === "production"

const cookieBase = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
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



export default { registerUser, loginUser, getMe, refreshToken, logoutUser }
