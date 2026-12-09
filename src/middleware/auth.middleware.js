import jwt from "jsonwebtoken"
async function check(req,res,next){
    const token=req.cookies.accessToken;
    if(!token){
        return res.status(400).json({
        message:"no token found"
        })
    }
    try {
            const decoded=jwt.verify(token,process.env.ACCESS_TOKEN)
            req.user=decoded;  // magic 
            next();
    } catch (error) {
        res.status(500).json({message:"server error"},error)
    }
}
export default check;
