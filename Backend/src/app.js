import express from "express"
import authRouter from "../src/routes/auth.routes.js"
import postRouter from "../src/routes/post.routes.js";
import cookieParser from "cookie-parser";
import cors from "cors"
const app=express();
app.use(cors({
    origin:process.env.CORS_ORIGIN,     // for allowing cross-origin
    credentials:true
}))
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth",authRouter)
app.use("/api/posts",postRouter)
app.use((req,res)=>{
    res.status(404).json({message:"Route not found"})
})
export default app;
