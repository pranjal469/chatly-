import { sendWelcomeEmail } from "../emails/emailHandler.js";
import { generateToken } from "../lib/utils.js";
import User from "../models/user.js";
import bcrypt from "bcryptjs";
import "dotenv/config";
import {ENV} from "../lib/env.js";
import cloudinary from "../lib/cloudinary.js";

// import generateToken from "../utils/generateToken.js"; // enable if JWT setup

export const signup = async (req, res) => {
  const { fullName, email, password } = req.body;

  try {
    // 1. Check if all fields are provided
    if (!fullName || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // 2. Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    // 3. Check if user already exists
    const user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: "Email already exists" });
    }

    // 4. Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 5. Create new user
    const newUser = new User({
      fullName,
      email,
      password: hashedPassword,
    });
    if(newUser){
      const savedUser =  await newUser.save();
      generateToken(savedUser._id,res);
        
        res.status(201).json({
            _id: newUser._id,
            fullName: newUser.fullName,
            email:newUser.email,
            profilePic: newUser.profilePic,
        });
        try {
        await sendWelcomeEmail(newUser.email, newUser.fullName, ENV.CLIENT_URL);
      } catch (err) {
        console.error("❌ Failed to send welcome email:", err);
      }
        
    }else{
        res.status(400).json({message: "Inavlid user data"})
    }

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Check if the user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // 2. Compare password
    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    generateToken(user._id,res);
    res.status(200).json({
      _id: user._id,
      fullName:user.fullName,
      profilePic: user.profilePic,
    });

  } catch (error) {
    console.error("❌ Login error:", error);
    res.status(500).json({ message: "Server error" });
  };
  

  
};
export const logout = async (_, res) =>{
  res.cookie("jwt","",{maxAge:0});
  res.status(200).json({message:"logged out successfully"})

  
};

export const updateprofile = async(req,res)=>{
  try{
   const {profilePic} = req.body;
   if (!profilePic) {
      return res.status(400).json({ message: "No profile picture provided" });
    }
   const userId = req.user._id;
   const uploadResponse = await cloudinary.uploader.upload(profilePic);
   const updatedUser = await User.findByIdAndUpdate(userId,
     {profilePic: uploadResponse.secure_url}, 
    {new: true});
  }catch(error){
    console.log("error in update profile",error);
    res.status(500).json({message:"internal server error"});
  }
}


