import {Router} from "express"
import {register,login,logout,getMe,refresh} from "../controller/auth.controller.js"
import check from "../middleware/auth.middleware.js";       
const router=Router();

router.post("/register",register);
router.post("/login",login);
router.get("/me",check,getMe);
router.post("/refresh",check,refresh);
router.post("/logout",check,logout);

export default router;
