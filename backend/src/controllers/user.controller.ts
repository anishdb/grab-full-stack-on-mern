import { Request, Response } from "express";
import { ApiResponse } from "../utils/ApiResponse";
import { AsyncHandler } from "../utils/AsyncHandler";
import { ApiError } from "../utils/ApiError";
import User, { IUser } from "../models/user.model";
import {
  deleteImageFromCloudinary,
  uploadImageOnCloudinary,
} from "../utils/cloudinary";
import Follow from "../models/follow.model";

const getProfile = AsyncHandler(async (req: Request, res: Response) => {
  const user = req.user;
  return res
    .status(200)
    .json(new ApiResponse(200, "User profile fetched successfully", user));
});

const updateProfile = AsyncHandler(async (req: Request, res: Response) => {
  const { fullName, bio, dateOfBirth } = req.body;
  const user = req?.user;

  if (
    fullName === undefined &&
    bio === undefined &&
    dateOfBirth === undefined
  ) {
    throw new ApiError(400, "Please provide at least one field to update");
  }

  let updateUser: Partial<Pick<IUser, "fullName" | "bio" | "dateOfBirth">> = {};

  if (fullName != undefined) updateUser.fullName = fullName;
  if (bio != undefined) updateUser.bio = bio;
  if (dateOfBirth != undefined) updateUser.dateOfBirth = dateOfBirth;

  const updatedUser = await User.findByIdAndUpdate(
    user?._id,
    { $set: updateUser },
    { new: true, runValidators: true },
  ).select("-password");

  if (!updatedUser) {
    throw new ApiError(404, "User not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, "User profile updated successfully", updatedUser),
    );
});

const updateAvatar = AsyncHandler(async (req: Request, res: Response) => {
  const user = req.user;
  const avatar = req.file;

  if (!avatar) {
    throw new ApiError(400, "Please provide an avatar image");
  }

  if (user?.avatar?.public_id) {
    await deleteImageFromCloudinary(user.avatar.public_id);
  }

  const avatarLocalPath = avatar.path;

  const avatarUploadOnCloudinary =
    await uploadImageOnCloudinary(avatarLocalPath);
  console.log(avatarUploadOnCloudinary);

  const { public_id, url, secure_url } = avatarUploadOnCloudinary;
});

const getAllUsers = AsyncHandler(async (req: Request, res: Response) => {
  // const users = await User.find().where("_id").ne(req.user?._id).select("-password");
  const users = await User.find({
    _id: { $ne: req.user?._id },
  }).select("-password");
  return res
    .status(200)
    .json(new ApiResponse(200, "Users fetched successfully", users));
});

const getUserByUsername = AsyncHandler(async (req: Request, res: Response) => {
  const { userName } = req.params;

  const user = await User.findOne({
    userName,
    _id: { $ne: req.user?._id },
  }).select("-password");
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  return res
    .status(200)
    .json(new ApiResponse(200, "User fetched successfully", user));
});

const followUser = AsyncHandler(async (req: Request, res: Response) => {
  const { userId } = req.params;
  const currentUser = req.user;


  if (!currentUser) {
    throw new ApiError(401, "Please login to follow a user");
  }

  if (currentUser._id.toString() === userId) {
    throw new ApiError(400, "You cannot follow yourself");
  }

  const userToFollow = await User.findById(userId);

  if (!userToFollow) {
    throw new ApiError(404, "User not found");
  }

  const existingFollow = await Follow.findOne({
    follower: currentUser._id,
    following: userToFollow._id,
  });

  if (existingFollow) {
    throw new ApiError(400, "You are already following this user");
  }

  const follow = await Follow.create({
    follower: currentUser._id,
    following: userToFollow._id,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, "User followed successfully", follow));
});

const unfollowUser = AsyncHandler(async (req: Request, res: Response) => {
  const { userId } = req.params;
  const currentUser = req.user;

  if (!currentUser) {
    throw new ApiError(401, "Please login to unfollow a user");
  }

  if (currentUser?._id.toString() === userId) {
    throw new ApiError(400, "You cannot unfollow yourself");
  }

  const userToUnfollow = await User.findById(userId);

  if (!userToUnfollow) {
    throw new ApiError(404, "User not found");
  }

  const existingFollow = await Follow.findOne({
    follower: currentUser._id,
    following: userToUnfollow._id,
  });
  if (!existingFollow) {
    throw new ApiError(400, "You are not following this user");
  }

  await Follow.deleteOne({
    follower: currentUser._id,
    following: userToUnfollow._id,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, "User unfollowed successfully", {}));
});

export {
  getProfile,
  updateProfile,
  updateAvatar,
  getAllUsers,
  getUserByUsername,
  followUser,
  unfollowUser,
};
