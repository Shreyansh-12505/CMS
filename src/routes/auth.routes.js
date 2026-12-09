import {Router} from "express"
import {register,login,logout,getMe} from "../controller/auth.controller.js"
import check from "../middleware/auth.middleware.js";       
const router=Router();

router.post("/register",register);
router.post("/login",login);
router.get("/me",check,getMe);
router.post("/logout",logout)

export default router;
