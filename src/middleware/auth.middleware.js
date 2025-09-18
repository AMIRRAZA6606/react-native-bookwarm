
import User from '../models/User.js'
import jwt from 'jsonwebtoken'

const protectRoute= async(req,res,next)=>{
try {
    
    const token = req.header("Authorization").replace("Bearer","")
    if(!token) return res.status(401).json({message:"no authentication toke, access denied"});


    const decode = jwt.verify(token,process.env.JWT_SECRET)

    const user = await User.findById(decode.userId).select("-password")
    if(!user) return res.status(401).json({message:"User is not valid"})

        req.user = user;
        next()
} catch (error) {
    res.status(401).json({message:"Token is not valid"})
}
}


export default protectRoute