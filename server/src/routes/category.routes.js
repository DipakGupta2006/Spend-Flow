import express from "express"
import authMiddleware from "../middlewares/auth.middleware.js"
import categoryController from "../controllers/category.controller.js"
const router = express.Router()


router.post("/", authMiddleware.protect, categoryController.createCategory)



export default router