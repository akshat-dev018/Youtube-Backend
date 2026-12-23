import express from "express";
import { signup } from "../controller/signupController.js";


const router = express.Router();

router.post("/signup",signup)

export default router