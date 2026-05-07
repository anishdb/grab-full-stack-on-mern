import cloudinary from "../config/cloudinary.config";
import fs from "fs/promises";

const uploadImageOnCloudinary = async (
  localFilePath: string | undefined,
): Promise<any> => {
  try {
    if (!localFilePath) return null;
    const result = await cloudinary.uploader.upload(localFilePath, {
      folder: "avatar",
      public_id: `avatar_${Date.now()}_${Math.round(Math.random() * 1e9)}`,
      resource_type: "image",
    });

    await fs.unlink(localFilePath).catch(() => {});

    return result;
  } catch (error) {
    console.error("Failed to upload image on cloudinary:", error);
    if (localFilePath) {
      await fs.unlink(localFilePath).catch(() => {});
    }
    return null;
  }
};

const deleteImageFromCloudinary = async (publicId: string): Promise<any> => {
  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
    });
    return result;
  } catch (error) {
    console.error("Failed to delete image from Cloudinary:", error);
  }
};

const uploadVideoOnCloudinary = async (localFilePath: string): Promise<any> => {
  try {
    if (!localFilePath) return null;
    const result = await cloudinary.uploader.upload(localFilePath, {
      folder: "video",
      resource_type: "video",
      public_id: `video_${Date.now()}_${Math.round(Math.random() * 1e9)}`,
    });

    await fs.unlink(localFilePath).catch(() => {});

    return result;
  } catch (error) {
    console.error("Failed to upload video on cloudinary:", error);
    if (localFilePath) {
      await fs.unlink(localFilePath).catch(() => {});
    }
    return null;
  }
};

const deleteVideoFromCloudinary = async (publicId: string): Promise<any> => {
  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: "video",
    });
    return result;
  } catch (error) {
    console.error("Failed to delete video from Cloudinary:", error);
  }
};

export { uploadImageOnCloudinary, deleteImageFromCloudinary, uploadVideoOnCloudinary, deleteVideoFromCloudinary };


