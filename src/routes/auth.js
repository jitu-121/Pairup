const express=require("express");
const User=require("../models/user");
const authRouter=express.Router();
const {ValidateSignUpData}=require("../utils/validation.js");
const bcrypt= require("bcrypt");

function getCookieOptions() {
  const isProd = process.env.NODE_ENV === "production";
  return {
    expires: new Date(Date.now() + 8 * 3600000),
    httpOnly: true,
    sameSite: isProd ? "none" : "lax",
    secure: isProd,
  };
}
authRouter.post("/signup", async (req, res) => {
 try {
  ValidateSignUpData(req)
  const {firstName,lastName,emailId,password}=req.body;
  const hashedPassword= await bcrypt.hash(password,10);
  const user = new User({
    firstName,
    lastName,  
    emailId,
    password:hashedPassword,
  });
  if(user?.emailId.length>70)
    {
      throw new Error("plz enter a email shorter than 70 characters");
    }
    const savedUser=await user.save();
    const token =await savedUser.getJWT();
    res.cookie("token", token, getCookieOptions());
    res.json({message:"User Added successfully!", data : savedUser});
  } catch (err) {
    res.status(400).send("Error:" + err.message);
  }
});

authRouter.post("/login",async(req,res)=>{
  try{
    const{emailId,password}=req.body;
    const user= await User.findOne({emailId:emailId});
     
    if(!user)
    {
      throw new Error("user does not exist");
    }
    const isPasswordvalid= await user.validatePassword(password);

    if(isPasswordvalid)
    {
      const token=await user.getJWT();
      res.cookie("token", token, getCookieOptions());
      res.send(user);

    }
    else {
      throw new Error("password is incorrect");
    }

  }
  catch(err){
    res.status(400).send("email or password is incorrect "+ err.message)
  }
})
authRouter.post("/logout",async(req,res)=>{
    const isProd = process.env.NODE_ENV === "production";
    res.cookie("token", null, {
        expires: new Date(Date.now()),
        httpOnly: true,
        sameSite: isProd ? "none" : "lax",
        secure: isProd,
    });
    res.json({message:"user logged out successfully"});
});
 module.exports =authRouter; 