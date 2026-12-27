import bcrypt from "bcrypt";
import mongoose from "mongoose";
import  jwt   from "jsonwebtoken";

import cloudinary from "../config/cloudinary.js";
import userModel from "../models/user.model.js";

export const signup = async (req, res) => {
    try {
        const { email, password, channelName, phone } = req.body;

        if (!email || !password || !channelName || !phone) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (!req.files || !req.files.logoUrl) {
            return res.status(400).json({
                message: "Channel logo is required"
            });
        }

        const existingUser = await userModel.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const uploadImage = await cloudinary.uploader.upload(
            req.files.logoUrl.tempFilePath
        );

        const newUser = new userModel({
            _id: new mongoose.Types.ObjectId(),
            email: email.trim(),
            password: hashedPassword,
            channelName: channelName.trim(),
            phone: phone.trim(),
            logoUrl: uploadImage.secure_url,
            logoId: uploadImage.public_id
        });

        const savedUser = await newUser.save();
        const user = savedUser.toObject();
        delete user.password;

        return res.status(201).json({
            message: "User registered successfully",
            user
        });

    } catch (error) {
        console.error("Signup error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

export const login = async (req,res)=>{
    try {

        const {email,password} =req.body;

        if(!email || !password){
            return res.status(400).json({
                message:"Email and password are required"
            })
        }

        const existingUser = await userModel.findOne({email});

        if(!existingUser){
            return res.status(404).json({
                message:"User not found"
            })
        };

        const isValid = await bcrypt.compare(password,existingUser.password);

        if(!isValid){
            return res.status(401).json({
                message:"Invalid credentials"
            })
        };

        const token = jwt.sign({
            _id:existingUser._id,
            channelName:existingUser.channelName,
            email:existingUser.email,
            phone:existingUser.phone,
            logoId:existingUser.logoId,
        },process.env.JWT_TOKEN,
        {expiresIn:"10d"}
    );

    res.status(200).json({
             _id:existingUser._id,
            channelName:existingUser.channelName,
            email:existingUser.email,
            phone:existingUser.phone,
            logoId:existingUser.logoId,
            logoUrl :existingUser.logoUrl,
            token:token,
            subscribers:existingUser.subscribers,
            subscribedChannels:existingUser.subscribedChannels
    })


    } catch (error) {
        console.error("Login error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

export const getProfile = async(req,res)=>{
    try {
        const user = await userModel.findById(req.user._id).select("-password");

        if(!user){
            return res.status(404).json({
                message:"User not found"
            });
        }

        return res.status(200).json({ user });
    } catch (error) {
        console.error("getProfile error:", error.message);
        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

export const updateProfile = async(req,res)=>{
    try {
        
        const {channelName,phone}= req.body;

        let updatedData = {};
        if(channelName !== undefined && channelName.trim() !== ""){
            updatedData.channelName = channelName.trim();
        }
        if(phone !== undefined && phone.trim() !== ""){
            updatedData.phone = phone.trim();
        }

        const existingUser = await userModel.findById(req.user._id);
        if(!existingUser){
            return res.status(404).json({ message:"User not found" });
        }

        if(req.files && req.files.logoUrl){
            const uploadImage = await cloudinary.uploader.upload(req.files.logoUrl.tempFilePath);

            if(existingUser.logoId){
                await cloudinary.uploader.destroy(existingUser.logoId).catch(console.error);
            }

            updatedData.logoUrl = uploadImage.secure_url;
            updatedData.logoId = uploadImage.public_id;
        }

        const updatedUser = await userModel.findByIdAndUpdate(
            req.user._id,
            updatedData,
            {new:true}
        ).select("-password");

        res.status(200).json({
            message:"Profile updated successfully",
            updatedUser
        })

    } catch (error) {
        console.error("updateProfile error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

export const subscribe = async(req,res)=>{
    try {

        const { channelId } = req.body;
        const userId = req.user._id;

        if(!channelId || !mongoose.Types.ObjectId.isValid(channelId)){
            return res.status(400).json({
                message: "Valid channelId is required"
            });
        }

        // Prevent self-subscription
        if (userId.toString() === channelId.toString()) {
            return res.status(400).json({
                message: "You cannot subscribe to yourself"
            });
        }

        // Check if channel exists
        const channel = await userModel.findById(channelId);

        if (!channel) {
            return res.status(404).json({
                message: "Channel not found"
            });
        }

        const channelObjectId = new mongoose.Types.ObjectId(channelId);

        // Add channel ID atomically only if not already subscribed
        const result = await userModel.updateOne(
            { _id: userId, subscribedChannels: { $ne: channelObjectId } },
            {
                $addToSet: {
                    subscribedChannels: channelObjectId
                }
            }
        );

        // If new subscription
        if (result.modifiedCount > 0) {

            const updatedChannel = await userModel.findByIdAndUpdate(
                channelObjectId,
                {
                    $inc: {
                        subscribers: 1
                    }
                },
                { new: true }
            ).select("subscribers");

            return res.status(200).json({
                message: "Subscribed successfully",
                subscribers: updatedChannel.subscribers,
                subscribed: true
            });
        }

        // Already subscribed
        return res.status(200).json({
            message: "You are already subscribed",
            subscribers: channel.subscribers,
            subscribed: true
        });

    } catch (error) {

        console.error("Subscribe error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

export const unsubscribe = async(req,res)=>{
    try {
        const { channelId } = req.body;
        const userId = req.user._id;

        if(!channelId || !mongoose.Types.ObjectId.isValid(channelId)){
            return res.status(400).json({
                message: "Valid channelId is required"
            });
        }

        const channelObjectId = new mongoose.Types.ObjectId(channelId);
        const channel = await userModel.findById(channelObjectId);
        if(!channel){
            return res.status(404).json({
                message: "Channel not found"
            });
        }

        const result = await userModel.updateOne(
            { _id: userId, subscribedChannels: channelObjectId },
            { $pull: { subscribedChannels: channelObjectId } }
        );

        if(result.modifiedCount > 0){
            const updatedChannel = await userModel.findByIdAndUpdate(
                channelObjectId,
                { $inc: { subscribers: -1 } },
                { new: true }
            ).select("subscribers");

            const safeSubscribers = Math.max(0, updatedChannel.subscribers);
            if(safeSubscribers !== updatedChannel.subscribers){
                await userModel.updateOne({ _id: channelId }, { $set: { subscribers: 0 } });
            }

            return res.status(200).json({
                message: "Unsubscribed successfully",
                subscribers: safeSubscribers,
                subscribed: false
            });
        }

        return res.status(200).json({
            message: "You are not subscribed to this channel",
            subscribers: channel.subscribers,
            subscribed: false
        });
    } catch (error) {
        console.error("Unsubscribe error:", error.message);
        return res.status(500).json({
            message: "Internal server error"
        });
    }
};