import express from "express"

import commentModel from "../models/comments.model.js"
import {checkAuth} from "../middleware/auth.middleware.js"
import {newComment}  from "../controller/commentController.js"

const router = express.Router();

router.post("/newComment",checkAuth,newComment);

export default router