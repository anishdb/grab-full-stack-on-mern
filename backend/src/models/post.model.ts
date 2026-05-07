import mongoose, { Schema, Document, Model } from "mongoose";


interface IMedia {
  public_id: string;
  url: string;
}

interface IPost extends Document {
  title: string;
  caption: string;
  author: mongoose.Types.ObjectId;
  mediaType: "image" | "text" | "video";
  media?: IMedia[];
  upvotes: number;
  downvotes: number;
  commentsCount: number;
  isPublished: boolean;
}

const PostSchema: Schema<IPost> = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: [100,"Title should be less than or equal to 100 characters"],
    },
    caption: {
      type: String,
      trim: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    mediaType: {
      type: String,
      required: true,
      enum: ["image", "text", "video"],
    },
    media: [{
      public_id: {
        type: String,
        required: false,
      },
      url: {
        type: String,
        required: false,
      },
    }],
    upvotes: {
      type: Number,
      default: 0,
    },
    downvotes: {
      type: Number,
      default: 0,
    },
    commentsCount: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

const Post: Model<IPost> = mongoose.model<IPost>("Post", PostSchema);

export default Post;
