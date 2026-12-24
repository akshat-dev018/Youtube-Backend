import express from "express";

import {checkAuth} from "../middleware/auth.middleware.js"
import { uploadVideo } from "../controller/videoController.js";

const router = express.Router();
 
router.post("/upload", checkAuth,uploadVideo) 

export default router;