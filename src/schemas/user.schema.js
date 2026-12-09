import mongoose from "mongoose";
const userSchema=new mongoose.Schema({
       username:{
        type:String,
        required:true,
       trim:true
       },
       password:{
        type:String,
        required:true,
        select:false   //v.imp
       },
       email:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
        trim:true
       },
       refreshToken:{
       type:String,
       select:false   //v.imp
       },
       role:{
        type:String,
        enum:["admin","user"],
        default:"user"
       }

},
{
       timestamps:true
}
)

const userModel=mongoose.model("users",userSchema)
export default userModel;
