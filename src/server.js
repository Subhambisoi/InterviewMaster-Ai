require("dotenv").config({ path: __dirname + "/.env" })

const app = require("./app")
const connectToDB = require("./config/database")

const startServer = async () => {
    try {
        await connectToDB()
        app.listen(3000, () => {
            console.log("Server is running on port 3000")
        })
    } catch (err) {
        console.error("Failed to start server:", err.message)
        process.exit(1)
    }
}

startServer()