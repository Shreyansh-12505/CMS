import userModel from "../schemas/user.schema.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt"
async function register(req,res) {
   try {
    const {username,password,email} = req.body;
    const user=await userModel.findOne({
    $or:[
        {email},
        {username}
    ]
})
if(user){
     return res.status(400).json({
        message:"User already exist"
     })
}
 const salt=await genSalt(10);
 const hashPass=await bcrypt.hash(password,salt);  //providing extra safety 
 const newUser=await userModel.create({
    username,
    email,
    password:hashPass
 })

 return res.status(201).json({
    message:"user registered successfully",
    newUser
 })

   }
   
   catch (error) {
    return res.status(500).json({
        message:"internal server error",
        error
    })
   }

}


async function login(req,res) {
     const {username,password,email} = req.body;
 try {   
       const user=await userModel.findOne({
              email
})
if(user){
     return res.status(400).json({
        message:"User already exist"
     })
}
const isMatch=await bcrypt.compare(password,user.password)   
  if(!isMatch){
    return res.status(400).json({message:"invalid password"})
  }
  //dual token strategy

  const accessToken=jwt.sign({
    userId: user._id
  },
process.env.ACCESS_TOKEN,
{
    expiresIn:'15m'
})

 const refreshToken=jwt.sign({
    userId:user._id
 },
 process.env.REFRESH_TOKEN,
 {
    expiresIn:'7d'
 }
)

res.cookie("accessToken",accessToken,{
   httpOnly:true,
   sameSite:"strict",
   maxAge:15*60*1000
});
res.cookie("refreshToken",refreshToken,{
   httpOnly:true,
   maxAge:7*24*60*60*1000
});
user.refreshToken=refreshToken;
user.save();

res.status(201).json({
   message:"user logged-in successfully"
})

 }
 catch(error){
 return res.json({message:"server error "},
    error
 )
 }
}

async function getMe(req,res) {
 
   try {
      const id=req.user._id;
      if(!id){
      return res.status(404).json({message:"not found"});
       }
   const show=await userModel.findById(id);   /* token can be active if it has the expiration time left  with no user active or deleted account */
   if(!show){
      return res.status(404).json({
         message:"not found"
      })
   }
   return res.status(200).json({
      message:"user currently logged In",
      show,
      
   })
   } 
      catch (error) {
         console.log(error);
      return res.status(500).json({message:"server error"})
   }
}
const refresh = async(req,res) =>{
  
   try {
       const rf=req.cookies.refreshToken;
   if(!rf){
      return res.status(401).json({
         message:"Unauthorized"
      })
   }
   let decoded;
   try {
    decoded=jwt.verify(rf,process.env.REFRESH_TOKEN);
   } 
    catch (error) {
       return res.status(401).json({
         message:"please login again"
      })
   }
   
      const user=await userModel.findById(decoded._id).select("+refreshToken");
      if(!user || user.refreshToken!==rf){
         return res.status(403).json({
                message:"session revoked plss login.."
            })
      }
      const newAccessToken=jwt.sign({
         _id:user._id,
         role:user.role
      },
   process.env.ACCESS_TOKEN,
   {
      expiresIn:"15m"
   }
   )
   res.cookie("accessToken",newAccessToken,{
      httpOnly:true,
      sameSite:"strict",
      maxAge:15*60*1000
   })

 res.status(200).json({message:"new access token generated.."})
   } 
   catch(error) {
      console.log(error);
      return res.status(500).json({message:"server error"})
   } 
} 

  async function logout(req,res){
   const cookies=req.cookies;
    const rt=req.cookies.refreshToken;
    const found=await userModel.findOne(rt);
    if(found){
      found.refreshToken=null;
      await found.save();
    }
   res.clearCookie("accessToken",accessToken,{
      httpOnly:true,
      sameSite:true
   })
   res.clearCookie("refreshToken",refreshToken,{
      httpOnly:true,
      sameSite:true
   })
  res.status(201).json({
        message:"user loggedOut successfully"
     })
}

export default {register,login,logout,getMe};

