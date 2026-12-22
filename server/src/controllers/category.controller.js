import categoryModel from "../models/category.models.js"
import mongoose from 'mongoose'
import transactionModel from "../models/transaction.models.js"
import budgetModel from "../models/budget.models.js"



const createCategory = async (req, res) => {
    try {
        const { name, type, icon, color } = req.body

        if (!name || !type || typeof name !== "string") {
            return res.status(400).json({
                message: "Name and type are required",
            })
        }

        const normalizedName = name.trim()

        if (!normalizedName) {
            return res.status(400).json({
                message: "Category name cannot be empty",
            })
        }

        if (type !== "income" && type !== "expense") {
            return res.status(400).json({
                message: "Type should be either income or expense",
            })
        }

        const escapedName = normalizedName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        const duplicateCategory = await categoryModel.findOne({
            user: req.user._id,
            name: { $regex: `^${escapedName}$`, $options: "i" },
        })

        if (duplicateCategory) {
            return res.status(409).json({
                message: "Category already exists",
            })
        }

        const category = await categoryModel.create({
            user: req.user._id,
            name: normalizedName,
            type,
            icon: typeof icon === "string" && icon.trim() ? icon.trim() : "tag",
            color: typeof color === "string" && color.trim() ? color.trim() : "#6366f1",
        })

        return res.status(201).json({
            message: "Category created",
            category,
        })
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Category already exists",
            })
        }

        console.error("Error creating category:", error)
        return res.status(500).json({
            message: "Internal server error",
        })
    }
}


const getCategories = async (req, res) => {
    try {
        const filter = { user: req.user._id }
        const { type } = req.query

        if (type !== undefined) {
            if (type !== "income" && type !== "expense") {
                return res.status(400).json({
                    message: "Type should be either income or expense",
                })
            }
            filter.type = type
        }

        const categories = await categoryModel
            .find(filter)
            .sort({ createdAt: 1 })

        return res.status(200).json({
            message: "Categories fetched successfully",
            categories,
        })
    } catch (error) {
        console.error("Error fetching categories:", error)
        return res.status(500).json({
            message: "Internal server error",
        })
    }
}


const updateCategory = async (req, res) => {
    try {
        const { id } = req.params
        const { name, icon, color } = req.body

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: "Invalid category ID" })
        }

        const category = await categoryModel.findOne({
            _id: id,
            user: req.user._id,
        })

        if (!category) {
            return res.status(404).json({ message: "Category not found" })
        }

        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({ message: "Category name cannot be empty" })
            }

            const normalizedName = name.trim()
            const escapedName = normalizedName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

            const duplicate = await categoryModel.findOne({
                _id: { $ne: id },
                user: req.user._id,
                name: { $regex: `^${escapedName}$`, $options: "i" },
            })

            if (duplicate) {
                return res.status(409).json({ message: "Category already exists" })
            }

            category.name = normalizedName
        }

        if (icon !== undefined) {
            category.icon = typeof icon === "string" && icon.trim() ? icon.trim() : "tag"
        }

        if (color !== undefined) {
            category.color = typeof color === "string" && color.trim() ? color.trim() : "#6366f1"
        }

        await category.save()

        return res.status(200).json({
            message: "Category updated successfully",
            category,
        })
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: "Category already exists" })
        }

        console.error("Error updating category:", error)
        return res.status(500).json({ message: "Internal server error" })
    }
}


const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: "Invalid category ID" })
        }

        const category = await categoryModel.findOne({
            _id: id,
            user: req.user._id,
        })

        if (!category) {
            return res.status(404).json({ message: "Category not found" })
        }

        const usedInTransaction = await transactionModel.exists({
            user: req.user._id,
            category: id,
        })

        if (usedInTransaction) {
            return res.status(400).json({
                message: "Cannot delete category because it is used in existing transactions",
            })
        }

        const usedInBudget = await budgetModel.exists({
            user: req.user._id,
            category: id,
        })

        if (usedInBudget) {
            return res.status(400).json({
                message: "Cannot delete category because it is used in existing budgets",
            })
        }

        await category.deleteOne()

        return res.status(200).json({
            message: "Category deleted successfully",
        })
    } catch (error) {
        console.error("Error deleting category:", error)
        return res.status(500).json({ message: "Internal server error" })
    }
}




export default { createCategory, getCategories, updateCategory, deleteCategory }