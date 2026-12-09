import mongoose from "mongoose";
const postSchema=new mongoose.Schema({
     title:{
      type:String,
      required:true,
      trim:true
     },
     slug:{
      type:String,
      requied:true,
      unique:true,
      lowercase:true
     },
     body:{
      type:String,
      required:true
     },
     summary:{
      type:String,
      required:true
     },
     tags:{
      type:[String],
      reuired:true
     },
     status:{
      type:String,
      enum:['draft','publish'],
      default:draft
     },
    // author:{
    //  ObjectId:users
    // }
   
}
)
const postModel=mongoose.model("admins",postSchema)
export default postModel;
