import express from 'express';
import cookieParser from 'cookie-parser';
import cors from "cors"

import authRoutes from "./routes/auth.routes.js"
import expenseRoutes from "./routes/expense.routes.js"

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


app.use("/api/auth", authRoutes)
app.use("/api/expense", expenseRoutes)




export default app