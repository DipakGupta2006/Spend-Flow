import categoryModel from "../models/category.models.js"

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

export default { createCategory }