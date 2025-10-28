import express from "express";
import { signup, login, logout,updateprofile } from "../controllers/auth.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { arcjetProtection } from "../middleware/arcjet.middleware.js";

const router = express.Router();
router.use(arcjetProtection);


// ✅ Signup
router.post("/signup", signup);

// ✅ Login
router.post("/login",arcjetProtection,login);

// ✅ Logout
router.post("/logout", logout);
//updateprofile

router.post("/update-profile",protectRoute, updateprofile );

router.get("/check",protectRoute,(req,res)=> res.status(200).json(res.user));

export default router;
