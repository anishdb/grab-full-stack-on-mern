import { Request, Response } from "express";
import PendingUser from "../models/pendingUser.model";
import User from "../models/user.model";
import { ApiError } from "../utils/ApiError";
import { ApiResponse } from "../utils/ApiResponse";
import { AsyncHandler } from "../utils/AsyncHandler";
import bcrypt from "bcrypt";
import {
  uploadImageOnCloudinary,
  deleteImageFromCloudinary,
} from "../utils/cloudinary";
import sendOtpMail from "../utils/SendOtpMail";
import crypto from "crypto";
import { options } from "../constant";

const register = AsyncHandler(async (req: Request, res: Response) => {
  let publicId: string | null = null;

  try {
    const { userName, fullName, email, password } = req.body;
    const avatar = req.file;
    

    if (
      [userName, fullName, email, password].some(
        (field) => typeof field !== "string" || field.trim() === "",
      )
    ) {
      throw new ApiError(400, "All fields are required");
    }

    if (!avatar) {
      throw new ApiError(400, "Avatar is required");
    }

    if (password.length < 8) {
      throw new ApiError(400, "Password should be at least 8 characters long");
    }

    const isExistingUser = await User.findOne({
      $or: [{ email }, { userName }],
    });
    
    if (isExistingUser) {
      throw new ApiError(409, "User already exists");
    }

    const otp = crypto.randomInt(1000, 9999).toString();
    const hashOtp = await bcrypt.hash(otp, 10);

    const avatarLocalPath = avatar.path;
    const uploadeAvatarOnCloud = await uploadImageOnCloudinary(avatarLocalPath);

    if (!uploadeAvatarOnCloud) {
      throw new ApiError(
        500,
        "Avatar upload failed. please try again later!.",
      );
    }

    publicId = uploadeAvatarOnCloud.public_id;

    await PendingUser.deleteMany({ email });

    const pendingUser = await PendingUser.create({
      fullName,
      email,
      password,
      userName,
      avatar: {
        asset_id: uploadeAvatarOnCloud.asset_id,
        public_id: uploadeAvatarOnCloud.public_id,
        secure_url: uploadeAvatarOnCloud.secure_url,
        url: uploadeAvatarOnCloud.url,
      },
      otp: hashOtp,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    if (!pendingUser) {
      throw new ApiError(500, "Something went wrong, please try again later");
    }

    await sendOtpMail(email, otp);

    return res
      .status(201)
      .json(new ApiResponse(201, "OTP sent for verification", null));
  } catch (error: any) {
    if (publicId) {
      await deleteImageFromCloudinary(publicId);
    }
    throw new ApiError(error.status || 500, error.message);
  }
});

const verifyOtpRegister = AsyncHandler(async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;

    if ([email, otp].some((field) => typeof field !== "string" || field.trim() === "")) {
      throw new ApiError(400, "All fields are required");
    }
    const pendingUser = await PendingUser.findOne({ email });

    if (!pendingUser) {
      throw new ApiError(400, "OTP expired or invalid request");
    }

    if (pendingUser.expiresAt < new Date()) {
      await PendingUser.deleteOne({ email });
      throw new ApiError(400, "OTP expired ");
    }

    if (!pendingUser.otp) {
      throw new ApiError(400, "OTP not found");
    }
    

    const isOtpVerified = await bcrypt.compare(String(otp), pendingUser.otp);

    if (!isOtpVerified) {
      throw new ApiError(400, "OTP expired or invalid OTP");
    }

    const user = await User.create({
      fullName: pendingUser.fullName,
      email: pendingUser.email,
      password: pendingUser.password,
      userName: pendingUser.userName,
      avatar: pendingUser.avatar,
      isEmailVerified: true,
    });

    if (!user) {
      throw new ApiError(500, "Something went wrong, please try again later");
    }

    await PendingUser.deleteOne({ email });

    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save();

    return res
      .status(201)
      .cookie("refreshToken", refreshToken, options)
      .cookie("accessToken", accessToken, options)
      .json(
        new ApiResponse(
          201,
          "User registered successfully",
          { user, accessToken, refreshToken }
        ),
      );
  } catch (error: any) {
    throw new ApiError(error.status || 500, error.message);
  }
});

const login = AsyncHandler(async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if ([email, password].some((field) => typeof field !== "string" || field.trim() === "")) {
      throw new ApiError(400, "All fields are required");
    }
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      throw new ApiError(400, "Invalid email or User not found");
    }

    const isPasswordMatch = await user.isPasswordCorrect(password);
    if (!isPasswordMatch) {
      throw new ApiError(400, "Invalid password");
    }

    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save();

    return res
      .status(200)
      .cookie("refreshToken", refreshToken, options)
      .cookie("accessToken", accessToken, options)
      .json(
        new ApiResponse(
          200,
          "User logged in successfully",
          { user, accessToken, refreshToken }
        ),
      );
  } catch (error: any) {
    throw new ApiError(error.status || 500, error.message);
  }
});

const forgetPassword = AsyncHandler(async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) {
      throw new ApiError(400, "Email is required");
    }

    const user = await User.findOne({ email }).select(
      "+password +otp.otp +otp.otpExpiryAt",
    );

    if (!user) {
      throw new ApiError(400, "User not found");
    }

    const otp = crypto.randomInt(1000, 9999).toString();
    const hashOtp = await bcrypt.hash(otp, 10);

    user.otp = {
      otp: hashOtp,
      otpExpiryAt: new Date(Date.now() + 5 * 60 * 1000),
    };

    await user.save();

    await sendOtpMail(email, otp);

    return res
      .status(201)
      .json(new ApiResponse(201, "OTP sent for verification", null));
  } catch (error: any) {
    throw new ApiError(error.status || 500, error.message);
  }
});

const forgetPasswordOtpVerify = AsyncHandler(async (req: Request, res: Response) => {
  try {
    const { email, otp, newPassword } = req.body;

    if ([email, otp, newPassword].some((field) => typeof field !== "string" || field.trim() === "")) {
      throw new ApiError(400, "All fields are required");
    }
    const user = await User.findOne({ email }).select(
      "+password +otp.otp +otp.otpExpiryAt",
    );

    if (!user || !user.otp) {
      throw new ApiError(400, "OTP expired or invalid request");
    }

    if (user.otp.otpExpiryAt && user.otp.otpExpiryAt < new Date()) {
      user.otp = undefined;
      await user.save();

      throw new ApiError(400, "OTP expired ");
    }

    const isOtpVerified = await bcrypt.compare(String(otp), user.otp.otp || "");

    if (!isOtpVerified) {
      throw new ApiError(400, "OTP expired or invalid OTP");
    }

    user.password = newPassword;
    user.otp = undefined;
    await user.save();

    return res
      .status(200)
      .json(new ApiResponse(200, "Password updated successfully", null));
  } catch (error: any) {
    throw new ApiError(error.status || 500, error.message);
  }
});

const logout = AsyncHandler(async (req: Request, res: Response) => {
  try {
    res.clearCookie("refreshToken");
    res.clearCookie("accessToken");

    return res
      .status(200)
      .json(new ApiResponse(200, "User logged out successfully", null));
  } catch (error: any) {
    throw new ApiError(error.status || 500, error.message);
  }
});

export {
  register,
  verifyOtpRegister,
  login,
  forgetPassword,
  forgetPasswordOtpVerify,
  logout,
};
