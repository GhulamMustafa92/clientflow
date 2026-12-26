const mongoose = require("mongoose")
const dotenv = require("dotenv")

dotenv.config()

let connectionPromise

const connectDB = () => {
    if (!process.env.MONGODB_URL) {
        return Promise.reject(new Error("MONGODB_URL is required"))
    }

    if (mongoose.connection.readyState === 1) return Promise.resolve(mongoose.connection)

    if (mongoose.connection.readyState === 2 && connectionPromise) return connectionPromise

    connectionPromise = mongoose.connect(process.env.MONGODB_URL)
        .then((connection) => {
            console.log("Database connected")
            return connection
        })
        .catch((error) => {
            connectionPromise = null
            throw error
        })

    return connectionPromise
}

module.exports = connectDB