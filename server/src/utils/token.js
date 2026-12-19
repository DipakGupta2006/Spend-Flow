import jwt from "jsonwebtoken"
import config from "../config/config.js"


const generateAccessToken = (userId) => {

    return jwt.sign(
        {
            id: userId
        },
        config.ACCESS_TOKEN_SECRET,
        {
            expiresIn: config.ACCESS_TOKEN_EXPIRY
        }
    )
    
}

const generateRefreshToken = (userId) => {

    return jwt.sign(
        {
            id: userId
        },
        config.REFRESH_TOKEN_SECRET,
        {
            expiresIn: config.REFRESH_TOKEN_EXPIRY
        }
    )
    
}


export default { generateAccessToken, generateRefreshToken }