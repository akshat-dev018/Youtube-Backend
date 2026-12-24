import express from "express";

import {checkAuth} from "../middleware/auth.middleware.js"
import { updateVideo, uploadVideo } from "../controller/videoController.js";

const router = express.Router();
 
router.post("/upload", checkAuth,uploadVideo);

router.post("/update/:id",checkAuth,updateVideo)

export default router;