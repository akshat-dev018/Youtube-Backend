import mongoose from "mongoose";

import userModel from "../models/user.model.js"
import videoModel from "../models/video.model.js"
import commentModel from "../models/comments.model";

export const newComment = async(req,res)=>{
    try {
        
        const {video_id, commentText} = req.body;

            if(!video_id || !commentText){
                return res.status(400).json({
                    error:"Video Id and Comment Text are required"
                })
            }

            const video = await videoModel.findById(video_id);

            if (!video) {
                return res.status(404).json({
                error: "Video not found"
                });
             }

            const newComment = new commentModel({
                video_id,
                commentText,
                user_id:req.user._id
            });

            await newComment.save();

            return res.status(200).json({
                message: "Comment added successfully",
                comment: newComment
            })

    } catch (error) {
        console.log("newComment error:", error);
        res.status(500).json(
        { error: "something went wrong", message: error.message });
      }

}