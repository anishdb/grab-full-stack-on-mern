import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"
import { errorHandler } from "./utils/ApiError"
import authRouter from "./routes/auth.route"
import { Api_Version_1 } from "./constant"
import userRouter from "./routes/user.router"
import postRouter from "./routes/post.router"

const app = express()

app.use(cors({
    origin: "*",
    credentials: true
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

app.use(`${Api_Version_1}/auth`, authRouter)
app.use(`${Api_Version_1}/user`, userRouter)
app.use(`${Api_Version_1}/post`, postRouter)





app.use(errorHandler)


export default app