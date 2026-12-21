import express from "express"
import authMiddleware from "../middlewares/auth.middleware.js"
import budgetController from "../controllers/budget.controller.js"
const router = express.Router()




export default router