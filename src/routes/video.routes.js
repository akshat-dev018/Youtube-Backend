import express from "express";

import {checkAuth} from "../middleware/auth.middleware.js"
import { updateVideo, uploadVideo, deleteVideo, getAllVideos, myVideo } from "../controller/videoController.js";

const router = express.Router();
 
router.post("/upload", checkAuth,uploadVideo);

router.post("/update/:id",checkAuth,updateVideo);

router.delete("/delete/:id",checkAuth,deleteVideo);

router.get("/all",getAllVideos);

router.get("/myVideos",checkAuth,myVideo);

export default router;