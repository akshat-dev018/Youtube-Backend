import mongoose from "mongoose";

import cloudinary from "../config/cloudinary.js";
import videoModel from "../models/video.model.js";
import commentModel from "../models/comments.model.js";

const parseTags = (tags) => {
    if (!tags) return [];
    if (Array.isArray(tags)) {
        return tags.map((tag) => String(tag).trim()).filter(Boolean);
    }
    return String(tags).split(",").map((tag) => tag.trim()).filter(Boolean);
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const uploadVideo = async(req,res)=>{

    let videoUpload;
    let thumbnailUpload;

    try {
        
        const {title, description, category, tags} = req.body;

        // Validate text fields
        if (!title || !description || !category) {
            return res.status(400).json({
                message: "Title, description and category are required"
            });
        }

        // Validate files
        if(!req.files || !req.files.video || !req.files.thumbnail){
            return res.status(400).json({
                message:"Video and Thumbnail fields are required"
            })
        };

        const video = req.files.video;
        const thumbnail = req.files.thumbnail;

        videoUpload = await cloudinary.uploader.upload(video.tempFilePath,{
            resource_type:"video",
            folder:"videos"
        });

        thumbnailUpload = await cloudinary.uploader.upload(thumbnail.tempFilePath,{
            folder:"thumbnails"
        });

        const newVideo = new videoModel({
            _id: new mongoose.Types.ObjectId(),
            title,
            description,
            user_id: req.user._id,
            videoUrl: videoUpload.secure_url,
            videoId: videoUpload.public_id,
            thumbnailUrl: thumbnailUpload.secure_url,
            thumbnailId: thumbnailUpload.public_id,
            category,
            tags: parseTags(tags),
        });

        await newVideo.save();
        await newVideo.populate("user_id", "channelName logoUrl subscribers");

        return res.status(201).json({
            message:"Video uploaded successfully",
            video:newVideo,
        });

    } catch (error) {
        console.error("Upload error:", error.message);

        // Cleanup partially uploaded Cloudinary assets
        if(thumbnailUpload?.public_id){
            await cloudinary.uploader.destroy(thumbnailUpload.public_id)
            .catch(console.error);
        }

        if(videoUpload?.public_id){
            await cloudinary.uploader.destroy(videoUpload.public_id,
                { resource_type: "video" }
            )
            .catch(console.error);
        }

        return res.status(500).json({
            message: "Video upload failed"
        });
    }
};

export const updateVideo = async(req,res)=>{
    try {
        
        const {title,description,category,tags} = req.body;

        const videoId = req.params.id;

        if(!mongoose.Types.ObjectId.isValid(videoId)){
            return res.status(400).json({ message: "Invalid video id" });
        }

        let video = await videoModel.findById(videoId);

        if(!video){
            return res.status(404).json({
                message:"video not found"
            });
        }

        if(video.user_id.toString() !== req.user._id.toString()){
            return res.status(403).json({error:"Unauthorized"});
        }

        if(req.files && req.files.thumbnail){
            if(video.thumbnailId){
                await cloudinary.uploader.destroy(video.thumbnailId).catch(console.error);
            }

            const newThumbnailUrl = await cloudinary.uploader.upload(
                req.files.thumbnail.tempFilePath,{
                    folder:"thumbnails"
                });

            video.thumbnailUrl = newThumbnailUrl.secure_url;
            video.thumbnailId = newThumbnailUrl.public_id;
        }

        // Update fields
        video.title = title || video.title;
        video.description = description || video.description;
        video.category = category || video.category;
        video.tags = tags !== undefined ? parseTags(tags) : video.tags;

        await video.save();
        await video.populate("user_id", "channelName logoUrl subscribers");

        res.status(200).json({
            message:"Video updated successfully",
            video
        });
        
    } catch (error) {
        console.error("updateVideo error:", error.message);
        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

export const deleteVideo = async(req,res)=>{
    try {
        const videoId = req.params.id;

        if(!mongoose.Types.ObjectId.isValid(videoId)){
            return res.status(400).json({ error: "Invalid video id" });
        }

        let video = await videoModel.findById(videoId);

        if(!video) return res.status(404).json({error:"Video not found!"});

        if(video.user_id.toString() !== req.user._id.toString()){
            return res.status(403).json({error:"Unauthorized"});
        }

        // Delete from cloudinary
        if(video.videoId){
            await cloudinary.uploader.destroy(video.videoId, {resource_type:"video"}).catch(console.error);
        }
        if(video.thumbnailId){
            await cloudinary.uploader.destroy(video.thumbnailId).catch(console.error);
        }

        await commentModel.deleteMany({ video_id: videoId });
        await videoModel.findByIdAndDelete(videoId);

        res.status(200).json({message:"video deleted successfully"});

    } catch (error) {
        console.log("deleteVideo error:",error);
        res.status(500).json({
            error: "something went wrong", message: error.message });
    }
};

export const getAllVideos = async (req,res)=>{
    try {
        const videos = await videoModel
            .find()
            .populate("user_id", "channelName logoUrl subscribers")
            .sort({createdAt:-1});
        res.status(200).json(videos);
    } catch (error) {
        console.log("getAllVideos error:",error);
        res.status(500).json({
            error: "something went wrong", message: error.message });
    }
};

export const myVideo = async(req,res)=>{
    try {
        const videos = await videoModel
            .find({user_id:req.user._id})
            .populate("user_id", "channelName logoUrl subscribers")
            .sort({createdAt:-1});
        res.status(200).json(videos);
    } catch (error) {
        console.log("myVideo error:", error);
        res.status(500).json(
            { error: "something went wrong", message: error.message });
    }
};

export const videoByCategory = async(req,res)=>{
    try {
        const category = req.params.category;
        const videos = await videoModel
            .find({ category: new RegExp(`^${escapeRegex(category)}$`, "i") })
            .populate("user_id", "channelName logoUrl subscribers")
            .sort({ createdAt: -1 });
        res.status(200).json(videos);
    } catch (error) {
        console.error("VideoByCategory Error:", error);
        res.status(500).json({ message: "Something went wrong" });
    }
};

export const videoByTag = async (req,res)=>{
    try {
        const tag = req.params.tag;
        const videos = await videoModel
            .find({ tags: new RegExp(`^${escapeRegex(tag)}$`, "i") })
            .populate("user_id", "channelName logoUrl subscribers")
            .sort({ createdAt: -1 });
        res.status(200).json(videos);
    } catch (error) {
        console.error("VideoByTag Error:", error);
        res.status(500).json({ message: "Something went wrong" });
    }
};

export const videoById = async (req,res)=>{
    try {
        const videoId = req.params.id;

        if(!mongoose.Types.ObjectId.isValid(videoId)){
            return res.status(400).json({ error: "Invalid video id" });
        }

        const userId = req.user?._id;

        const video = userId
            ? await videoModel.findByIdAndUpdate(
                videoId,
                { $addToSet: { viewedBy: userId } },
                { new: true }
            ).populate("user_id", "channelName logoUrl subscribers")
            : await videoModel.findById(videoId)
                .populate("user_id", "channelName logoUrl subscribers");

        if(!video) return res.status(404).json({error:"Video not found"});

        res.status(200).json(video);

    } catch (error) {
        console.error("VideoById Error:", error);
        res.status(500).json({ message: "Something went wrong" });
    }
};

export const videoLike = async(req,res)=>{
    try {
        const {videoId} = req.body;

        if(!videoId || !mongoose.Types.ObjectId.isValid(videoId)){
            return res.status(400).json({ message: "Valid videoId is required" });
        }

        const video = await videoModel.findByIdAndUpdate(
            videoId,
            {
                $addToSet:{likedBy:req.user._id},
                $pull:{disLikedBy:req.user._id}
            },
            { new: true }
        ).populate("user_id", "channelName logoUrl subscribers");

        if(!video){
            return res.status(404).json({ message: "Video not found" });
        }

        return res.status(200).json({
            message:"Liked the video",
            video
        });

    } catch (error) {
        console.error("Liked Error:", error);
        res.status(500).json({ message: "Something went wrong" });
    }
};

export const dislikedVideo = async (req,res)=>{
    try {
        const {videoId} = req.body;

        if(!videoId || !mongoose.Types.ObjectId.isValid(videoId)){
            return res.status(400).json({ error: "Valid videoId is required" });
        }

        const video = await videoModel.findByIdAndUpdate(
            videoId,
            {
                $addToSet:{disLikedBy:req.user._id},
                $pull:{likedBy:req.user._id}
            },
            { new: true }
        ).populate("user_id", "channelName logoUrl subscribers");

        if(!video){
            return res.status(404).json({ error: "Video not found" });
        }

        res.status(200).json({
            message: "Disliked the video",
            video
        });

    } catch (error) {
        console.error("Dislike Error:", error);
        res.status(500).json({ error: "Something went wrong" });
    }
};