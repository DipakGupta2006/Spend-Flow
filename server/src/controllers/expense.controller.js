import userModel from "../models/user.models.js";
import config from "../config/config.js";
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import generateTokenUtils from "../utils/token.js"



const dashboard = async (req, res) => {
    try {
        return res.status(200).json({
            message: "Fetched successfully",
            user: req.user,
        })
    } catch (error) {
        console.error("Error in dashboard:", error)
        return res.status(500).json({
            message: "Internal server error",
        })
    }
}


export default { dashboard }