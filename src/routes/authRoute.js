import express, { json } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';  // add .js if using ES modules
import jwt from 'jsonwebtoken'

const router = express.Router();


const generateToken=(userid)=>{
    return jwt.sign({userid},process.env.JWT_SECRET,{expiresIn:"1d"})
}



// console.log("secret code is ",process.env.JWT_SECRET)


    
// Signup route
router.post('/signup', async (req, res) => {
  try {
    const { username, email, password } = req.body;


 

    // Validation
    if (!username || !email || !password ) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password should be at least 6 characters long" });
    }

    if (username.length < 3) {
      return res.status(400).json({ message: "Username should be at least 3 characters long" });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "User already exists" });

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const profileImge=`https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`;
    // Create new user
    const newUser = new User({
      username,
      email,
      password: hashedPassword,
      profileImge, // This can be a URL (Cloudinary/S3) or a file path (local upload)
    });

    await newUser.save();

    const token = generateToken(newUser._id)
res.status(201).json({
    token,
    user:{
        id:newUser._id,
        username:newUser.username,
        email:newUser.email,
        profileImge:newUser.profileImge
    }
})

  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});


// login


router.post('/login',async(req,res)=>{

try {

  const {email,password}= req.body

  if(!email || !password){
    res.status(400).json({
      message:"All fields are Required"
    })
  }


  const matcUser = await User.findOne({email})

  if(!matcUser) return res.status(400).json({message:"user not found"})

   const isMatch = await bcrypt.compare(password, matcUser.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = generateToken(matcUser._id)

    res.status(200).json({
      token,
      user:{
        id: matcUser._id,
        username: matcUser.username,
        email: matcUser.email,
        profileImge: matcUser.profileImge,
      }
    })
  
} catch (error) {
  
}

})






export default router;
