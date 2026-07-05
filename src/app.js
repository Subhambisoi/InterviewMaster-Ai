const express = require("express")
const cors = require("cors")
const cookieParser = require("cookie-parser")

const app = express()

const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:3000",
    process.env.FRONTEND_URL,
    "https://interview-master-md9j8k6us-subhambisois-projects.vercel.app",
    "https://interview-master-ai-eight.vercel.app"
].filter(Boolean);

app.use(cors({
    origin: allowedOrigins,
    credentials: true
}))
app.use(express.json())
app.use(cookieParser())

/* require all the routes here */
const authRouter = require("./routes/auth.routes")
const aiRouter = require("./routes/ai.routes")

/* using all the routes here*/
app.use("/api/auth", authRouter)
app.use("/api/ai", aiRouter)

module.exports = app