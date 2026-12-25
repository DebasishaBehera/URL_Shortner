import express from "express"
import app from "./app/app.js"
import { connectDB } from "./config/db.js"

const server = express()
server.use(app)

await connectDB()

export default server
