import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {  
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // referencia al usuario que hizo el comentario
      required: true,
    },
    body: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500, // límite de caracteres opcional
    },
    likes: {
      type: Number,
      default: 0,
    },
    likedUsers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    dislikes: {
      type: Number,
      default: 0,
    },
    dislikedUsers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    totalReplies:{
      type:Number,
      default:0
    },
    replies:[ {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Comment', // si es una respuesta, apunta al comentario padre
      default: null,
    }],
  },
  {
    timestamps: true, // agrega createdAt y updatedAt automáticamente
  }
);

// 🔧 Ejemplo de método para toggle de like (como el que hicimos antes)
commentSchema.methods.toggleLike = async function (userId:string) {
  // Intentar dar like
  let comment = await this.model('Comment').findOneAndUpdate(
    { _id: this._id, likedUsers: { $ne: userId } },
    { $inc: { likes: 1 }, $addToSet: { likedUsers: userId } },
    { new: true }
  );

  if (!comment) {
    // Si ya tenía like, hacer "unlike"
    comment = await this.model('Comment').findOneAndUpdate(
      { _id: this._id, likedUsers: userId },
      { $inc: { likes: -1 }, $pull: { likedUsers: userId } },
      { new: true }
    );
  }

  return comment;
};

export const Comment = mongoose.models?.Comment || mongoose.model("Comment", commentSchema);

export default Comment;
