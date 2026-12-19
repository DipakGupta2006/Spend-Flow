import config from "../config/config.js";
import jwt from "jsonwebtoken";
import userModel from "../models/user.models.js";


const protect = (async (req, res, next) => {

    try {

        const authHeader = req.headers.authorization

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Authorization token is required"
            })
        }

        const token = authHeader.split(" ")[1]

        const decoded = jwt.verify(token, config.ACCESS_TOKEN_SECRET)

        const user = await userModel.findById(decoded.id).select("-password -refreshToken")

        if (!user) {
            return res.status(401).json({
                message: "User not found"
            })
        }

        req.user = user
        next()

    }
    catch (error) {
        return res.status(401).json({
            message: "Invalid or Expired token"
        })
    }

})


export default { protect }