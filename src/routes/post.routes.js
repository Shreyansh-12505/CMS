import {getAllPosts,createPosts,getPublishedPosts} from "../controller/post.controller.js"
import { Router } from "express"
import isAdmin from "../middleware/admin.middleware.js";
import check from "../middleware/auth.middleware.js";

const router=Router();

router.post("/createPost",check,isAdmin,createPosts)
router.get("/getAllPost",check,isAdmin,getAllPosts)
router.get("/getPublishedPost",check,getPublishedPosts)
export default router
