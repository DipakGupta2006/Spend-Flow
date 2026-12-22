import express from "express"
import authMiddleware from "../middlewares/auth.middleware.js"
import categoryController from "../controllers/category.controller.js"
const router = express.Router()


router.post("/", authMiddleware.protect, categoryController.createCategory)

router.get("/", authMiddleware.protect, categoryController.getCategories)

router.patch("/:id", authMiddleware.protect, categoryController.updateCategory)

router.delete("/:id", authMiddleware.protect, categoryController.deleteCategory)


export default router