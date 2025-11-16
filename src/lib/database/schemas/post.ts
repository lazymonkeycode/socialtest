import mongoose from 'mongoose';

const postSchema = new mongoose.Schema({
  
    content: {
        type: String,
        required: true,
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
   
    likedUsers:  {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User'
    },
    dislikedUsers:  {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User'
    },
    likes:{
        type:Number,
        default:0
    },

    totalComments:{
        type:Number,
        default:0
    },
    dislikes:{
            type:Number,
            default:0
        },
    comments: [
    { type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }
  
    ],

    visibility:{
        type:String,
        enum:["hidden","public","friends","followers"],
        default:"public"
    }


}, {
    timestamps: true
});


export const Post = mongoose.models?.Post || mongoose.model("Post", postSchema);

export default Post