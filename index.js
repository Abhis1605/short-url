const exprees = require("express")
const path = require("path")
const cookieParser = require("cookie-parser")
const { connectToMongoDB } = require("./connect")
const { restrictTo, checkForAuthentication } = require("./middlewares/auth")
const URL = require("./models/url")

const staticRoute = require("./routes/staticRouter")
const urlRoute = require("./routes/url")
const userRoute = require("./routes/user")

const app = exprees()
const PORT = 3001

app.set("view engine", "ejs")
app.set("views", path.resolve("./views"))

// Built in Middlewares
app.use(exprees.json())
app.use(exprees.urlencoded({ extended: false }))
app.use(cookieParser())
app.use(checkForAuthentication)

connectToMongoDB("mongodb://127.0.0.1:27017/url-shortner").then(() => console.log("MongoDB Connected!!"))

app.use("/", staticRoute)
app.use("/url", restrictTo(["NORMAL"]) , urlRoute)
app.use("/user", userRoute)

app.get("/test", async (req, res) => {
    const allUrls = await URL.find({})
    return res.render('home', {
        urls: allUrls
    })
})

app.get('/url/:shortId', async (req, res) => {
    const shortId = req.params.shortId
   const entry =  await URL.findOneAndUpdate({
        shortId
    }, {
        $push: {
            visitHistory: {
                timestamp: Date.now()
            }
        }
    })
    res.redirect(entry.redirectURL)
})

app.listen(PORT, () => {
    console.log(`Server Started at PORT ${PORT}`)
})