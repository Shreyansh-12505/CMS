import mongoose from "mongoose";
const postSchema=new mongoose.Schema({
     title:{
      type:String,
      required:true,
      trim:true
     },
     slug:{
      type:String,
      required:true,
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
      required:true
     },
     status:{
      type:String,
      enum:['draft','published'],
      default:"draft"
     },
    author:{
        type:mongoose.Schema.Types.ObjectId,
        required:true,
        ref:"users"
    },
    category:{
        type:String,
        trim:true,
        index:true
    }
   
},
{timestamps:true}
)
const postModel=mongoose.model("posts",postSchema)
export default postModel;
