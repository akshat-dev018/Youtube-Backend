import dotenv from "dotenv";
import express from "express";
import fileUpload from "express-fileupload";
import cors from "cors";
import os from "os";

import connectDB from "../config/db.config.js";
import userRoutes from "../routes/user.routes.js";
import videoRoutes from "../routes/video.routes.js";
import commentRoutes from "../routes/comment.routes.js";

dotenv.config();

const app = express();

connectDB();

const allowedOrigins = process.env.CLIENT_URL
    ? process.env.CLIENT_URL.split(",").map((origin) => origin.trim())
    : ["http://localhost:5173", "http://localhost:4173", "http://127.0.0.1:5173"];

app.use(cors({
    origin: allowedOrigins,
    credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(fileUpload({
    useTempFiles: true,
    tempFileDir: os.tmpdir(),
}));

app.get("/", (req, res) => {
    res.status(200).json({ message: "YouTube Clone Backend API is running" });
});

app.get("/api/v1/health", (req, res) => {
    res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/v1/user", userRoutes);

// Video Route
app.use("/api/v1/video", videoRoutes);

// Comment Route
app.use("/api/v1/comment", commentRoutes);

export default app;