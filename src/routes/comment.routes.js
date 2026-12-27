import express from "express"

import commentModel from "../models/comments.model.js"
import {checkAuth} from "../middleware/auth.middleware.js"
import {newComment, deleteComment}  from "../controller/commentController.js"

const router = express.Router();

router.post("/newComment",checkAuth,newComment);

router.delete("/:commentId",checkAuth,deleteComment);

export default router