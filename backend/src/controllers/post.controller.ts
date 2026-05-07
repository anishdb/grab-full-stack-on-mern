import { Request, Response } from "express";
import { AsyncHandler } from "../utils/AsyncHandler";
import { ApiError } from "../utils/ApiError";
import { uploadImageOnCloudinary, uploadVideoOnCloudinary } from "../utils/cloudinary";
import Post from "../models/post.model";
import { ApiResponse } from "../utils/ApiResponse";

// Video multer
// {
//   fieldname: 'media',
//   originalname: '128646-741704858_medium.mp4',
//   encoding: '7bit',
//   mimetype: 'video/mp4',
//   destination: './public/temp/',
//   filename: '1771345404426_350830949.mp4',
//   path: 'public\\temp\\1771345404426_350830949.mp4',
//   size: 5540990
// }

// image multer
// {
//   fieldname: 'media',
//   originalname: 'women-1.jpg',
//   encoding: '7bit',
//   mimetype: 'image/jpeg',
//   destination: './public/temp/',
//   filename: '1771345474699_378875898.jpg',
//   path: 'public\\temp\\1771345474699_378875898.jpg',
//   size: 13717
// }


const createPost = AsyncHandler(async (req: Request, res: Response) => {
  const { title, caption, mediaType } = req.body;
  const media = req.files;
  const currentUser = req.user;

  console.log(media);

  if (
    [title, mediaType].some(
      (field) => typeof field !== "string" || field.toString().trim() === "",
    )
  ) {
    throw new ApiError(400, "All fields are required");
  }

  if (mediaType === "image" || mediaType === "video") {
    if (!media) {
      throw new ApiError(400, "Please upload a file");
    }
  }

  const MAX_FILE_SIZE = 104857600; // 100MB

  if (mediaType === "image") {
    if (!media?.mimetype.startsWith("image/")) {
      throw new ApiError(400, "Invalid file type. Only Image are allowed.");
    }
    if (media.size > MAX_FILE_SIZE) {
      throw new ApiError(413, "File size should be less than 100MB");
    }

  const uploadMedia  =  await uploadVideoOnCloudinary(media?.path)

  if(!uploadMedia){
      throw new ApiError(500, "Failed to upload media to cloudinary");
  }
  const { url, public_id } = uploadMedia;

  const postModel = await Post.create({
    title,
    caption,
    author: currentUser?._id,
    mediaType,
    media: [{
      public_id,
      url,
    }]
  })

  return res.status(201).json( new ApiResponse(201, "Post created successfully", postModel) )
  }
  if (mediaType === "video") {
    if (!media?.mimetype.startsWith("video/")) {
      throw new ApiError(400, "Invalid file type. Only Video are allowed.");
    }
    if (media.size > MAX_FILE_SIZE) {
      throw new ApiError(413, "File size should be less than 100MB");
    }

  const uploadMedia  =  await uploadImageOnCloudinary(media?.path)

  if(!uploadMedia){
      throw new ApiError(500, "Failed to upload media to cloudinary");
  }
  const { url, public_id } = uploadMedia;

  const postModel = await Post.create({
    title,
    caption,
    author: currentUser?._id,
    mediaType,
    media: [{
      public_id,
      url,
    }]
  })

  return res.status(201).json( new ApiResponse(201, "Post created successfully", postModel) )
  }

   const postModel = await Post.create({
    title,
    caption,
    author: currentUser?._id,
    mediaType,
  })

   return res.status(201).json( new ApiResponse(201, "Post created successfully", postModel) )


});

export { createPost };
