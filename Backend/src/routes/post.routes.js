import {getAllPosts,createPosts,getPublishedPosts,updatePosts,deletePosts,getPostBySlug} from "../controller/post.controller.js"
import { Router } from "express"
import isAdmin from "../middleware/admin.middleware.js";
import check from "../middleware/auth.middleware.js";

const router=Router();

router.post("/createPost",check,isAdmin,createPosts)
router.get("/getAllPost",check,isAdmin,getAllPosts)
router.get("/getPublishedPost",check,getPublishedPosts)
router.put("/updatePost/:id",check,isAdmin,updatePosts)
router.delete("/deletePost/:id",check,isAdmin,deletePosts)
router.get("/getPostBySlug/:slug",check,getPostBySlug)

    
export default router
