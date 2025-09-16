require("dotenv").config();
const mongoose = require("mongoose");

mongoose.connect(process.env.MONGO_URI);

mongoose.connection.on("connected", ()=>{
    console.log("MongoDB Connected")
})

mongoose.connection.on("error", (error)=>{
  console.log(`Error is ${error}`)
})

module.exports = mongoose