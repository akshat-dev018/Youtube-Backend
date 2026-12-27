import express from "express"

import {checkAuth, optionalAuth} from "../middleware/auth.middleware.js"
import {newComment, deleteComment, updateComment ,videoAllComments}  from "../controller/commentController.js"

const router = express.Router();

router.post("/newComment",checkAuth,newComment);

router.delete("/:commentId",checkAuth,deleteComment);

router.put("/:commentId",checkAuth,updateComment);

router.get("/comment/:videoId", optionalAuth, videoAllComments);

export default router