import mongoose, { Schema, Document, Model } from "mongoose";

interface IAvatar {
  asset_id: string;
  public_id: string;
  url: string;
  secure_url: string;
}

export interface IPendingUser extends Document {
  userName?: string;
  fullName?: string;
  email: string;
  password?: string;
  avatar?: IAvatar;
  otp?: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const avatarSchema = new Schema<IAvatar>({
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

const pendingUserSchema = new Schema<IPendingUser>({
  userName: String,
  fullName: String,
  email: {
    type: String,
    required: true,
    index: true,
  },
  password: String, // hashed
  avatar: avatarSchema,
  otp: String, // hashed
  expiresAt: {
    type: Date,
    required: true
  },
}, { timestamps: true });

pendingUserSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

const PendingUser: Model<IPendingUser> = mongoose.model<IPendingUser>("PendingUser", pendingUserSchema);

export default PendingUser;
