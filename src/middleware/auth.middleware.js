import jwt from "jsonwebtoken"
async function check(req,res,next){
    const token=req.cookies?.accessToken;
    if(!token){
        return res.status(401).json({
        message:"unauthorized user"
        })
    }
    try {
            const decoded=jwt.verify(token,process.env.ACCESS_TOKEN);
            req.user=decoded;  // magic 
            next();
    } catch (error) {
        res.status(401).json({message:"not verified or token expired"})
    }
}
export default check;
