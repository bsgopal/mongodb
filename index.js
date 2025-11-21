import express from 'express';
import mongoose from 'mongoose';
import bodyParser from 'body-parser';
import dbConnect from './db/db.js';
import studentRoutes from './routes/studentRoutes.js';


const app = express();
const PORT = 3000;
const HOST = 'localhost';

app.use(express.json());
app.use('/api/student/', studentRoutes);

export function generateOtp(){
 const otp =  Math.floor(100000 + Math.random() * 900000).toString();
 return otp;
}



app.listen(PORT, () => {
  console.log(`Server is running on http://${HOST}:${PORT}`);
    dbConnect();
});