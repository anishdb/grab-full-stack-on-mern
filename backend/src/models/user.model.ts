import mongoose, { Schema, Document, Model } from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

interface IAvatar {
  asset_id: string;
  public_id: string;
  url: string;
  secure_url: string;
}

interface IOtp {
  otp?: string;
  otpExpiryAt?: Date;
}

export interface IUser extends Document {
  userName: string;
  fullName: string;
  email: string;
  password?: string;
  role: "admin" | "user";
  dateOfBirth?: Date;
  avatar?: IAvatar;
  refreshToken?: string;
  bio?: string;
  isEmailVerified: boolean;
  otp?: IOtp;
  isPasswordCorrect(candidatePassword: string): Promise<boolean>;
  generateAccessToken(): string;
  generateRefreshToken(): string;
}

const avatarSchema:Schema<IAvatar> = new Schema({
  asset_id: {
    type: String,
    required: true,
  },
  public_id: {
    type: String,
    required: true,
  },
  url: {
    type: String,
    required: true,
  },
  secure_url: {
    type: String,
    required: true,
  },
}, { _id: false });

const otpSchema:Schema<IOtp> = new Schema({
  otp: {
    type: String,
    select: false,
  },
  otpExpiryAt: {
    type: Date,
    select: false,
  },
}, { _id: false });

const UserSchema:Schema<IUser> = new Schema(
  {
    userName: {
      type: String,
      required: [true, "User Name is required"],
      unique: true,
      trim: true,
      lowercase: true,
    },
    fullName: {
      type: String,
      required: [true, "Full Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        "Please provide a valid email",
      ],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password should be at least 8 characters long"],
      select: false,
    },
    role: {
      type: String,
      enum: ["admin", "user"],
      default: "user",
    },
    dateOfBirth: {
      type: Date,
    },
    avatar: avatarSchema,
    refreshToken: {
      type: String,
      select: false,
    },
    bio: {
      type: String,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    otp: otpSchema
  },
  { timestamps: true },
);

UserSchema.index({ userName: 1 });

UserSchema.pre("save" , async function () {
  if (!this.isModified("password")) return ;

  if (this.password) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});

UserSchema.methods.isPasswordCorrect = async function (candidatePassword: string): Promise<boolean> {
  if (!this.password) return false;
  return await bcrypt.compare(candidatePassword, this.password);
};

UserSchema.methods.generateAccessToken = function (): string {
  if (!process.env.ACCESS_TOKEN_SECRET)
    throw new Error("ACCESS_TOKEN_SECRET is not defined");

  return jwt.sign(
    { userId: this._id, role: this.role },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRATION as jwt.SignOptions["expiresIn"] },
  );
};

UserSchema.methods.generateRefreshToken = function (): string {
  if (!process.env.REFRESH_TOKEN_SECRET)
    throw new Error("REFRESH_TOKEN_SECRET is not defined");

  return jwt.sign(
    { userId: this._id, role: this.role },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRATION as jwt.SignOptions["expiresIn"] },
  );
};

const User: Model<IUser> = mongoose.model<IUser>("User", UserSchema);

export default User;
