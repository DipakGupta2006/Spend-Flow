import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import expenseController from "../controllers/expense.controller.js";
const router = express.Router()

router.get("/", authMiddleware.protect, expenseController.dashboard )



export default router
