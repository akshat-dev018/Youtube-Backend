import express from "express";
import { signup, login ,updateProfile, 
    subscribe, unsubscribe, getProfile
} from "../controller/userController.js";
import { checkAuth } from "../middleware/auth.middleware.js";


const router = express.Router();

router.post("/signup",signup);

router.post("/login",login);

router.get("/me",checkAuth,getProfile);

router.put("/update-profile",checkAuth, updateProfile);

router.post("/subscribe",checkAuth,subscribe);

router.post("/unsubscribe",checkAuth,unsubscribe);

export default router