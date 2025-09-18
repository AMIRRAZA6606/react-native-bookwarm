import express, { json } from 'express'
import cloudinary from '../db/cloudinary.js'
import Book from '../models/Book.js'
import protectRoute from '../middleware/auth.middleware.js'
const router =  express.Router()


router.post('/',protectRoute,async(req,res)=>{
    try {
        
        const { title,caption, bookimage,rating} = req.body

        if(!title || !caption || !bookimage || !rating){
            res.status(400).json({
                message:"Plz provide all fields"
            })
        }

const uploadedImg = await cloudinary.uploader.upload(bookimage)
const imgUrl = uploadedImg.secure_url;

const newBook = new Book({
    title,
    caption,
    bookimage:imgUrl,
    user:req.user._id
})

await newBook.save()

res.status(201).json(newBook)

    } catch (error) {

        res.status(500).json({message:"Error occed during recommend image"})
        
    }
})


router.get('/',protectRoute,async(req,res)=>{
    try {

        const page = req.query.page || 1
        const limit = req.query.limit || 5
        const skip= (page-1) *limit
        const allBooks = await Book.find().sort({createdAt:-1}).skip(skip).limit(limit).populate("user","username profileImge")
       
       const totalBooks = await Book.countDocuments();
        res.send({
            allBooks,
            currentPage:page,
            totalBooks,
            totalPage:Math.ceil(totalBooks / limit)
        })
    } catch (error) {
        console.log("Error occured during fetching ")
        res.send(500).json({message:"Server error"})
    }
})

// delete book 


router.delete('/:id',protectRoute,async(req,res)=>{
    try {
        
        const book = await Book.findById(req.params.id)
        if(!book) return res.status(404).json({message:"Book not found"})


            if(book.user.toString() !== req.user._id.toString()) return
            res.status(401).json({message:"Unauthorized"})

// cloudaniry image del 

if(book.image &&  book.image.includes("cloudinary")){
    try {
        const publicId = book.image.split('/').pop().split('.')[0]
         await cloudinary.uploader.destroy(publicId)
    } catch (error) {

        console.log("Error deleting image from cloudaniry",error)
        
    }
}

            await book.deleteOne()
            res.json({message:"Book Deleted Successfully"})
    } catch (error) {

        console.log("Error deleted book",error)
        res.status(500).json({message:"Internal server Error"})
        
    }
})


// get recomanded book by the logedin user 

router.get('/iser',protectRoute,async(req,res)=>{
    try {

    
        const books = await Book.find({user:req.user._id}).sort({createdAt:-1})

        res.json(books)
       
 
    } catch (error) {
        console.log("Get User books error ",error.message)
        res.send(500).json({message:"Server error"})
    }
})




export default router