import mongoose from "mongoose";

const chatSchema = new mongoose.Schema({
    username:{type:String, required:true},
    text:{type:String},
    createdAt:{type:Date, default: Date.now}
})

export const chatModel = mongoose.model("Chats", chatSchema);