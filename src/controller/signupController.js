
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import UserModel from "../models/user.model.js";
import cloudinary from "../config/cloudinary.js";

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

        const existingUser = await UserModel.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const uploadImage = await cloudinary.uploader.upload(
            req.files.logoUrl.tempFilePath
        );

        const newUser = new UserModel({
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
