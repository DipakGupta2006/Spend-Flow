import express from 'express';
import cookieParser from 'cookie-parser';
import cors from "cors"

import authRoutes from "./routes/auth.routes.js"
import expenseRoutes from "./routes/expense.routes.js"
import categoryRoutes from "./routes/category.routes.js"
import transactionRoutes from "./routes/transaction.routes.js"
import budgetRoutes from "./routes/budget.routes.js"

const app = express()

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean)

app.use(
    cors(
        {
            origin: allowedOrigins,
            credentials: true
        }
    )
)

app.use(express.json())
app.use(cookieParser())


app.use("/api/auth", authRoutes)    // Login, Register, Forgot Password, /me
app.use("/api/expense", expenseRoutes)  // Dashboard summary & charts


app.use("/api/categories", categoryRoutes)     // Category CRUD
app.use("/api/transactions", transactionRoutes) // Income + Expense CRUD, filters, CSV
app.use("/api/budgets", budgetRoutes)          // Monthly budgets & warnings



export default app