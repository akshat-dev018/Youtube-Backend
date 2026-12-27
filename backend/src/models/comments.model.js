import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
    video_id:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Video",
        required:true
    },
    commentText:{
        type:String,
        required:true
    },
    user_id:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    }
},{timestamps:true})

const commentModel = mongoose.model("Comments",commentSchema);

export default commentModel