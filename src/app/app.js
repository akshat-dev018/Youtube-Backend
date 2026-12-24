import dotenv from "dotenv";
import express from "express";
import fileUpload from "express-fileupload";


import connectDB from "../config/db.config.js";
import userRoutes from "../routes/user.routes.js";
import videoRoutes from "../routes/video.routes.js"

dotenv.config();

const app = express();

connectDB();

app.use(express.json());

app.use(fileUpload({
    useTempFiles:true,
    tempFileDir:"/tmp/"
}))

app.use("/api/v1/user", userRoutes);

// Video Route
app.use("/api/v1/video", videoRoutes);



export default app;