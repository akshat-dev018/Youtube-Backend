import express from "express";

import {checkAuth} from "../middleware/auth.middleware.js"
import { updateVideo, uploadVideo, deleteVideo } from "../controller/videoController.js";

const router = express.Router();
 
router.post("/upload", checkAuth,uploadVideo);

router.post("/update/:id",checkAuth,updateVideo);

router.delete("/delete/:id",checkAuth,deleteVideo);

export default router;