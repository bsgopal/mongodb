import {Student} from "../module/studentSchema.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { generateOtp } from "../index.js";
import { sendOTPEmail } from "../utilities/emailController.js";
import { Otp } from "../module/otpSchema.js";
// import cookie from "cookie-parser";
//signup


const handleStudentSignup = async (req, res) => {
    try {
        

        if(req.body === undefined){
            return res.status(400).json({ message: "Request body is missing"});
        }
        const { name, email, password, age } =req.body;
        if(!name || !email || !password || !age){
            return res.status(400).json({ message: "All fields are required" });
        }
        const existingStudent = await Student.findOne({ email });
        if (existingStudent) {
            return res.status(409).json({ message: "Email already exists" });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        let newStudent = await Student.insertOne({name, email, password: hashedPassword, age});
        newStudent = delete Student.password;
        return res.status(201).json({ message: "Student registered successfully",data:newStudent });
    } catch (error) {
        return res.status(500).json({ message: "Internal server error",error: error.message });
    }
}

// Login logic here
const handleStudentLogin = async (req, res) => {
    
    try {
        
        if(req.body === undefined){
            return res.status(400).json({ message: "Request body is missing"});
        }
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }
        const student = await Student.findOne({ email });
        if (!student) {
            return res.status(401).json({ message: "Invalid email/email not exist" });
        }
        const isPasswordValid = await bcrypt.compare(password, student.password); 
        if (!isPasswordValid) {
            return res.status(401).json({ message: "Invalid  password" });
        }

        const payload = {id: student._id, email: email, password: password};
        const token = jwt.sign(payload,"1234",{expiresIn:"1h"});
        return res.status(200).json({ message: "Login successful", token: token });
    } catch (error) {
       return res.status(500).json({ message: "Internal server error",error: error.message }); 
    }
}


//delete account

const handleStudentDelete = async (req, res) => {
    try {

        const emailId = req.user.id;
        const student = await Student.findById(emailId);
        if(!student){
            return res.status(404).json({ message: "Student not found" });
        }
        if(student._id.toString() !== emailId){
            return res.status(403).json({ message: "Forbidden: You can only delete your own account" });
        }
        await Student.findByIdAndDelete(emailId);
        return res.status(200).json({ message: "Student account deleted successfully" });
    } catch (error) {
        return res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

//update password
const handleStudentUpdatePassword = async (req, res) => {
   
    try {
        if(req.body === undefined){
            return res.status(400).json({ message: "Request body is missing"});
        }
        const emailId = req.user.id;
        const password = req.cookies;
        const { newPassword,confirmPassword } = req.body;
        const student = await Student.findById(emailId);
        if(!student){
            return res.status(404).json({ message: "Student not found" });
        }
        if(!password){
            return res.status(400).json({message:"password doesnt exist"})
        }
        
        if (!isOldPasswordValid) {
            return res.status(401).json({ message: "Invalid old password" });
        }
        if(newPassword !== confirmPassword){
            return res.status(400).json({ message: "New password and confirm password does not match" });
        }
        const hashedNewPassword = await bcrypt.hash(newPassword, 10);
        await Student.findByIdAndUpdate(emailId,{ password: hashedNewPassword });
        return res.status(200).json({ message: "Password updated successfully" });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal server error", error: error.message });
        
    }
}


//send otp email
const sendOtp = async (req, res) => {
   try {
    if(req.body === undefined){
        return res.status(400).json({ message: "Request body is missing"});
    }
    const { email } = req.body;
    if (!email) {
        return res.status(400).json({ message: "Email is required" });
    }
    const student = await Student.findOne({ email });
    if (!student) {
        return res.status(404).json({ message: "Student with this email does not exist" });
    }
    const otp = generateOtp();
    //store otp in db
    
    const existOtp = await Otp.findOne({email})
    if(existOtp){
        return res.status(200).json({ message: "OTP already sent to this email", });
    }
    await Otp.create({ email, otp });
     await sendOTPEmail(email, otp);
     res.cookie('email', email);
    
    return res.status(200).json({ message: "OTP sent successfully", otp: otp });
   } catch (error) {
    return res.status(500).json({ message: "Internal server error", error: error.message });
   }
}


//verify otp

const handleVerifyOtp = async (req, res) => {
    try {
        if(req.body === undefined){
            return res.status(400).json({ message: "Request body is missing"});
        }
        const {email}=req.cookies;
        const { otp } = req.body;
        if(!email || !otp){
            return res.status(400).json({ message: "Email and OTP are required" });
        }
        const storedOtp = await Otp.findOne({ email });
        if (!storedOtp) {
            return res.status(400).json({ message: "OTP not found or expired" });
        }
        if (storedOtp.otp !== otp) {
            return res.status(400).json({ message: "Invalid OTP" });
        }
        // await Otp.deleteOne({ email });
        const jwtToken = jwt.sign(storedOtp,'1234',{expiresIn:"10m"});
        res.cookie('jwtToken', jwtToken);
        return res.status(200).json({ message: "OTP verified successfully and you can change the password" });
    } catch (error) {
        return res.status(500).json({ message: "Internal server error", error: error.message });
    }
}


export { handleStudentSignup, handleStudentLogin, handleStudentDelete, handleStudentUpdatePassword, sendOtp };