import express from "express"
import authController from "../controllers/auth.controller.js"
import authMiddleware from "../middlewares/auth.middleware.js"


const router = express.Router()

router.post("/register", authController.registerUser)
router.post("/login", authController.loginUser)
router.post("/refresh", authController.refreshToken)
router.post("/logout", authController.logoutUser)
router.get("/me", authMiddleware.protect, authController.getMe)

router.post("/forgot-password", authController.forgotPassword)
router.post("/verify-reset-otp", authController.verifyResetOtp)
router.post("/reset-password", authController.resetPassword)

export default router