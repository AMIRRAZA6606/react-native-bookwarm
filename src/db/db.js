import mongoose from 'mongoose'


export const dbConn = async()=>{
    try {
        
        const con = await mongoose.connect(process.env.MONGO_URI)

        console.log(`Database Connected ${con.connection.host}`)
    } catch (error) {
        
        console.log("not connetecd".error)
        process.exit(1)
    }
}