import nodemailer from 'nodemailer';

export const sendOTPEmail = async (recipientEmail, otp) => {
    try {
        // Create a transporter object using SMTP transport 
        const transporter = nodemailer.createTransport({
            service: 'Gmail',
            auth: {
                user:"bsgopal0@gmail.com",
                pass:"qael nzxk azfc vubh"
            }
        })
        // Set up email data
        const mailOptions = {
            from: '"Your App Name" <bsgopal0@gmail.com>',
            to: recipientEmail,
            subject: 'Your OTP Code',
            text: `Your OTP code is: ${otp}`,
            html: `<p>Your OTP code is: <b>${otp}</b></p>`
        };
        // Send email
        await transporter.sendMail(mailOptions);
    } catch (error) {
        console.error('Error sending OTP email:', error);
        throw new Error('Could not send OTP email');
    }
}