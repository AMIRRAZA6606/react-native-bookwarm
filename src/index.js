
import express from 'express'
const app=express()
import cors from 'cors'
import 'dotenv/config'
import {dbConn} from '../src/db/db.js'
import authRoute from '../src/routes/authRoute.js'
import bookRoute from '../src/routes/bookRoute.js'
const port= process.env.PORT  || 3000
console.log("port is ",port)

app.use(express.json())
 console.log("db connect is ", dbConn())
app.use('/api/auth',authRoute)
app.use('/api/book',bookRoute)

app.use(cors())

app.listen(port,()=>{
    console.log(`app is listing on port ${port}`)
  dbConn()
})