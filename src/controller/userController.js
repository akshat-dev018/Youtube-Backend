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
            email,
            password: hashedPassword,
            channelName,
            phone,
            logoUrl: uploadImage.secure_url,
            logoId: uploadImage.public_id
        });

        const user = await newUser.save();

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

export const updateProfile = async(req,res)=>{
    try {
        
        const {channelName,phone}= req.body;

        let updatedData = {channelName,phone};

        if(req.files && req.files.logoUrl){
            const uploadImage = await cloudinary.uploader.upload(req.files.logoUrl.tempFilePath);

            updatedData.logoUrl = uploadImage.secure_url;
            updatedData.lodoId = uploadImage.public_id;
        }

        const updatedUser = await userModel.findByIdAndUpdate(req.user._id,
            updatedData,{new:true}
        )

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

        // Prevent self-subscription
        if (userId.toString() === channelId?.toString()) {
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

        // Add channel ID if not already subscribed
        const result = await userModel.updateOne(
            { _id: userId },
            {
                $addToSet: {
                    subscribedChannels: channelId
                }
            }
        );

        // If new subscription
        if (result.modifiedCount > 0) {

            await userModel.updateOne(
                { _id: channelId },
                {
                    $inc: {
                        subscribers: 1
                    }
                }
            );

            return res.status(200).json({
                message: "Subscribed successfully"
            });
        }

        // Already subscribed
        return res.status(200).json({
            message: "You are already subscribed"
        });

    } catch (error) {

        console.error("Subscribe error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};