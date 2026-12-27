import mongoose from "mongoose";

import videoModel from "../models/video.model.js";
import commentModel from "../models/comments.model.js";

export const newComment = async(req,res)=>{
    try {
        
        const {video_id, commentText} = req.body;

        if(!video_id || !commentText?.trim()){
            return res.status(400).json({
                error:"Video Id and Comment Text are required"
            });
        }

        if(!mongoose.Types.ObjectId.isValid(video_id)){
            return res.status(400).json({
                error:"Invalid video id"
            });
        }

        const video = await videoModel.findById(video_id);

        if (!video) {
            return res.status(404).json({
                error: "Video not found"
            });
        }

        const createdComment = new commentModel({
            video_id,
            commentText: commentText.trim(),
            user_id:req.user._id
        });

        await createdComment.save();
        await createdComment.populate("user_id", "channelName logoUrl");

        return res.status(201).json({
            message: "Comment added successfully",
            comment: createdComment
        });

    } catch (error) {
        console.log("newComment error:", error);
        res.status(500).json(
            { error: "something went wrong", message: error.message });
    }
};

export const deleteComment = async(req,res)=>{
    try {
        
        const {commentId} = req.params;

        if(!mongoose.Types.ObjectId.isValid(commentId)){
            return res.status(400).json({ message:"Invalid comment id" });
        }

        const comment = await commentModel.findById(commentId);

        if(!comment){
            return res.status(404).json({message:"Comment not found"});
        }

        if(comment.user_id.toString() !== req.user._id.toString()){
            return res.status(403).json({
                message: "Unauthorized to delete the comment"
            });
        }
        
        await commentModel.findByIdAndDelete(commentId);

        return res.status(200).json({
            message:"Comment deleted successfully"
        });

    } catch (error) {
        console.log("deleteComment error:", error);
        res.status(500).json(
            { error: "something went wrong", message: error.message });
    }
};

export const updateComment = async(req,res)=>{
    try {
        
        const {commentId} = req.params;
        const {commentText} = req.body;

        if(!mongoose.Types.ObjectId.isValid(commentId)){
            return res.status(400).json({ message:"Invalid comment id" });
        }

        if (!commentText?.trim()) {
            return res.status(400).json({
                message: "Comment text is required"
            });
        }

        const comment = await commentModel.findById(commentId);

        if(!comment){
            return res.status(404).json({message:"Comment not found"});
        }

        if(comment.user_id.toString() !== req.user._id.toString()){
            return res.status(403).json({
                message: "Unauthorized to update the comment"
            });
        }

        const updatedComment = await commentModel.findByIdAndUpdate(
            commentId,
            { commentText: commentText.trim() },
            { new:true, runValidators:true }
        ).populate("user_id", "channelName logoUrl");

        return res.status(200).json({
            message:"comment updated successfully",
            comment:updatedComment
        });

    } catch (error) {
        console.log("updateComment error:", error);
        res.status(500).json(
            { error: "something went wrong", message: error.message });
    }
};

export const videoAllComments = async(req,res)=>{
    try {

        const {videoId} = req.params;

        if(!mongoose.Types.ObjectId.isValid(videoId)){
            return res.status(400).json({ message:"Invalid video id" });
        }

        const video = await videoModel.findById(videoId);

        if(!video){
            return res.status(404).json({message:"Video not found"});
        }

        const comments = await commentModel.find({
            video_id:videoId
        })
        .populate("user_id","channelName logoUrl")
        .sort({createdAt:-1});

        res.status(200).json({comments});

    } catch (error) {
        console.log("videoAllComment error:", error);
        res.status(500).json(
            { error: "something went wrong", message: error.message });
    }
};