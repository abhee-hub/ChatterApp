import mongoose from "mongoose";

export const config = async()=>{
    await mongoose.connect("mongodb://localhost:27017/ChatterApp");
    console.log("MongoDb is connected with mongoose")
}