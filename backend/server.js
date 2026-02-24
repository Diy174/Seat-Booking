const express = require('express')
const app = express()
const port = 3000
const session = require('express-session')
const connectDB = require('./config/connectDB')
const adminRoute = require("./routes/adminRoute")
const studentRoute=require("./routes/studentRoute")
const User = require("./models/userSchema");

app.set('view engine', 'ejs')
app.set("views", __dirname +"/views")
app.use(express.urlencoded())

connectDB.connectDB()

app.use(session({
    secret: 'keyboard cat',
    resave: false,
    saveUninitialized: true
}))

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})

