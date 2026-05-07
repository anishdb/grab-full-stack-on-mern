import mongoose,{Schema,Document, Model} from "mongoose";

interface IFollowDocument extends Document{
    follower: mongoose.Types.ObjectId;
    following: mongoose.Types.ObjectId;
}

const FollowSchema: Schema<IFollowDocument> = new Schema({
    follower: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    following: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
},{timestamps: true});

FollowSchema.index({follower: 1, following: 1}, {unique: true});

const Follow: Model<IFollowDocument> = mongoose.model<IFollowDocument>("Follow", FollowSchema);

export default Follow;