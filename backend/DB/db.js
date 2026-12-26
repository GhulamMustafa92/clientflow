const mongoose = require("mongoose")
const dotenv= require("dotenv")

dotenv.config()

const connectDB = () => {
    try{
        mongoose.connect(process.env.MONGODB_URL)
        console.log('data base connected')
    }catch(err){
        console.log("data base not connect",err)
    }
}
module.exports = connectDB