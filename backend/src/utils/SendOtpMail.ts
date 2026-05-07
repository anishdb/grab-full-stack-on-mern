import transporter from "../config/mail.config";
import dotenv from "dotenv";
dotenv.config();

const sendOtpMail = async (email: string, otp: string | number): Promise<boolean> => {
  try {
    await transporter.sendMail({
      from: `"Grab Support" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Your OTP Code For Grab Support",
      html: `
        <div style="font-family: Arial; padding: 20px;">
          <h2>OTP Verification</h2>
          <p>Your OTP is:</p>
          <h1 style="color: #2e86de;">${otp}</h1>
          <p>This OTP is valid for 5 minutes.</p>
          <p>Please do not share it with anyone.</p>
        </div>
      `,
    });
    return true;
  } catch (error) {
    console.error("OTP Mail Error:", error);
    return false;
  }
};

export default sendOtpMail;
