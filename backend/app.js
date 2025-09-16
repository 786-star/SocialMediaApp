const express = require("express");

require("dotenv").config();
const cors = require("cors");
const fileUpload = require("express-fileupload");
const morgan = require("morgan")
const { notFound, errorHandler } = require("./middleware/errorMiddleware")
// const app = express();
const db = require("./database/db")
const Routes = require("./routes/Routes");
const { server, app } = require("./socket/socket");

app.use(fileUpload())
app.use(express.urlencoded({ extended: false }))
app.use(express.json({ extended: true }))
// app.use(cors({ credentials: true, origin: ["http://localhost:5173"] }))
app.use(cors({ credentials: true, origin: true }));
app.use(morgan("dev"))


app.use("/api", Routes)


app.use(notFound);
app.use(errorHandler)
const PORT = process.env.PORT

server.listen(PORT, () => {
    console.log(`Server is running at PORT : ${PORT}`)
})