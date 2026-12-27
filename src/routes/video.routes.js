import express from "express";

import {checkAuth, optionalAuth} from "../middleware/auth.middleware.js"
import { updateVideo, uploadVideo, deleteVideo, 
    getAllVideos, myVideo,videoByCategory,
    videoByTag, videoById,videoLike,dislikedVideo
 } from "../controller/videoController.js";

const router = express.Router();
 
router.post("/upload", checkAuth,uploadVideo);

router.post("/update/:id",checkAuth,updateVideo);

router.delete("/delete/:id",checkAuth,deleteVideo);

router.get("/all",getAllVideos);

router.get("/myVideos",checkAuth,myVideo);

router.get("/category/:category",videoByCategory);

router.get("/tags/:tag",videoByTag);

router.get("/:id",optionalAuth,videoById);

router.post("/like",checkAuth,videoLike);

router.post("/disliked",checkAuth,dislikedVideo);

export default router;