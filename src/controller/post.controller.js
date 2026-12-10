import postModel from "../schemas/post.schema.js";
async function createPosts(req,res){
    try {
        const {title,body,summary,tags,category,status}=req.body;
      if(!title || !body || !summary || !tags){
        return res.status(400).json({
            message:"bad request"
        })
      }
       let slug=title
       slug=slug.toLowerCase().trim();
       slug=slug.replace(/[^a-z0-9\s-]/g, "");
       slug=slug.replace(/\s+/g,"-");
       
       const existingSlug=await postModel.findOne({slug});
       if(existingSlug){
        return res.status(400).json({message:"title already exist"})
       }
       const createNewPost=await postModel.create({
        title,body,summary,tags,category,slug,status,
        author:req.user._id
       })

       res.status(201).json({
        message:"Post created successfully",
        createNewPost
       })
    } catch (error) {
        return res.status(500).json({message:"server error"})
    }
      
}

async function getAllPosts(req,res) {
    try {
         const getPost=await postModel.find().populate("author","username email").sort({createdAt:-1});//sort method used for newly created documents to be at the top
        res.status(200).json({
        message:"Post fetched successfully",
        getPost
    }) 
    } catch (error) {
         return res.status(500).json({message:"server error"})
    }
}

async function getPublishedPosts(req,res) {
    try {
        const getPost=await postModel.find({status:"published"}).populate("author","username email").sort({createdAt:-1});//sort method used for newly created documents to be at the top
        res.status(200).json({
        message:"Post fetched successfully",
        getPost
         }) 
    } catch (error) {
        return res.status(500).json({message:"server error"})
    }
}

export {createPosts,getAllPosts,getPublishedPosts};
