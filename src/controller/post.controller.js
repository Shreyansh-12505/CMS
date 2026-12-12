import mongoose from "mongoose";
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
        author:req.user.userId
       })

       res.status(201).json({
        message:"Post created successfully",
        createNewPost
       })
    } catch (error) {
        console.error(error);
        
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
        //offset pagination         
        const {category,search,page=1,limit=10} = req.query;
        const filter={status:"published"};
        if(category){   // if category was there in the url..
            filter.category=category;
        }
        if(search){   // if search was there in the url..
            filter.$or=[
             {title:{$regex:search,$options:"i"}},    // for case insensitiveness
             {summary:{$regex:search,$options:"i"}}
            ]
        }
        const pageNo=Number(page);
        const limitNo=Number(limit);
        const skip=(pageNo-1)*limitNo;
        const getPost=await postModel.find(filter).populate("author","username email").sort({createdAt:-1}).skip(skip).limit(limitNo) /*sort method used for newly created documents to be at the top*/
        const totalPosts=await postModel.countDocuments(filter);
        
        res.status(200).json({
        message:"Post fetched successfully",
        getPost,
        totalPosts,
        currentPage:pageNo,
        totalPages:Math.ceil(totalPosts/limitNo)
         }) 
    } catch (error) {
        return res.status(500).json({message:"server error"})
    }
}

async function updatePosts(req,res) {
    try {
        const {title,body,summary,status,slug,category,tags}=req.body;
        const id = req.params.id;
        const check=mongoose.Types.ObjectId.isValid(id);
        if(!check){
            return res.status(400).json({
                message:"id not found or not matched"
            })
        }
       const updated=await postModel.findByIdAndUpdate(id,{title,body,summary,status,slug,category,tags},
        {new:true,runValidators:true}).populate("author","username email");
       if(!updated){
        return res.status(404).json({   
            message:"invalid post id"
        })
       }
        res.status(200).json({
        message:"updated the post successfully",
        updated
       })

    } catch (error) {
        return res.status(500).json({message:"server error"})
    }
}   

const deletePosts = async (req,res) => {
    try {
    const id = req.params.id;
    const check=mongoose.Types.ObjectId.isValid(id);
    if(!check){
        return res.status(400).json({
            message:"not found or not of the specified format"
        })
    }
    const deleted=await postModel.findByIdAndDelete(id)
    if(!deleted){
        return res.status(404).json({message:"Post not found"})
    }
    res.status(200).json({
        message:"Post successfully deleted"
    })
    } catch (error) {
          return res.status(500).json({message:"server error"})
    }
    
}

async function getPostBySlug(req,res) {
    try {
     const {slug} = req.params
    const getSlug=await postModel.findOne({slug,status:"published"}).populate("author","username email");
    if(!getSlug){
        return res.status(404).json({message:"not found"})
    }
    res.status(200).json({message:"fetched the post by slug successfully",post:getSlug})
    } catch (error) {
         return res.status(500).json({message:"server error"})
    }
}



export {createPosts,getAllPosts,getPublishedPosts,updatePosts,deletePosts,getPostBySlug};
