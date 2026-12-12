async function isAdmin(req,res,next) {
    try {
      const user=req.user;
    if(!user){
        return res.status(401).json({message:"unauthorised user"})
    }
     if(user.role!=='admin')
     { return res.status(403).json({
      message:"forbidden or admin not found"})
}
    next();
    }  
    catch (error) {
        return res.status(500).json({message:"server error"})
    }  
}
export default isAdmin;
