import mongoose from "mongoose";


const userActivitySchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    activityType: { type: String, enum: ['login', 'logout', 'post_created', 'comment_added', 'like_given'], required: true },
    title: { type: String, required: true },
    description: { type: String },
    data: { type: mongoose.Schema.Types.Mixed },
},{
    timestamps:true
});

export const UserActivity = mongoose.models?.UserActivity || mongoose.model("UserActivity", userActivitySchema);

export default UserActivity;