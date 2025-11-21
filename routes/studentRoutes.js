
import express from 'express';
import { handleStudentDelete, handleStudentLogin, handleStudentSignup, handleStudentUpdatePassword, sendOtp } from '../controller/studentControllers.js';
import { authentication } from '../auth/auth.js';




const studentRoutes = express.Router();

studentRoutes.post('/signup',handleStudentSignup);
studentRoutes.post('/login',handleStudentLogin)
studentRoutes.delete('/delete',authentication,handleStudentDelete);
studentRoutes.put('/update-password',authentication,handleStudentUpdatePassword);
studentRoutes.post('/otp',sendOtp);



export default studentRoutes;