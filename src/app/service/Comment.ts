import Post from "../../lib/database/schemas/post";
import { Post as PostDef } from "../types/post";
import Comment from "@/lib/database/schemas/comment";
class CommentService {
  private _id: string | undefined;
  private body: string;
  private user: string;
  private createdAt: Date | undefined;
  private visibility: string;
  private totalReplies:number

  constructor(comment: {
    _id?: string;
    body?: string;
    user?: string;
    createAt?: Date;
    visibility?: string;
    totalReplies?:number
  }) {
    this._id = comment._id || "";
    //this.author = comment.author
    //this.title = comment.title
    this.user = comment.user ?? "";
    this.createdAt = comment.createAt || new Date();
    this.body = comment.body ?? "";
    this.visibility = comment.visibility ?? "public";
    this.totalReplies = comment.totalReplies ?? 0
  }

  async addComment(postId: string) {
    let post = await Post.findById(postId);

    if (!post) throw new Error("Post doesnt exists");

    const _comment = new Comment({
      body: this.body,
      user: this.user,
      visibility: this.visibility,
    });

    post.comments.push(_comment._id);
    post.totalReplies = post.totalReplies + 1;
    await _comment.save();
    await post.save();

    // Popular el user
    await _comment.populate({ path: "user", select: "_id username avatar" });

    return JSON.parse(JSON.stringify(_comment));
  }

  async addReply(commentId: string,postId:string) {

    console.log(postId,"psot id")
    const post = await Post.findById(postId)

    if(!post) throw new Error("post doesnt exists");



    let parentComment = await Comment.findById(commentId);

    if (!parentComment) throw new Error("Comment doesnt exists");

    console.log(parentComment)
    const _comment = new Comment({
      body: this.body,
      user: this.user,
      visibility: this.visibility,
    });

    parentComment.replies.push(_comment._id);
    parentComment.totalReplies = parentComment.totalReplies + 1;

    await _comment.save();
    await parentComment.save();


    // Popular el user
    await _comment.populate({ path: "user", select: "_id username avatar" });

    post.totalComments=post.totalComments+1
    await post.save()
    
    
    return JSON.parse(JSON.stringify(_comment))
  }

  private async deleteCommentCascade(commentId: string) {
    const comment = await Comment.findById(commentId);

    if (!comment) return;

    // 1. Eliminar respuestas del comentario de forma recursiva
    for (const childId of comment.responses) {
      await this.deleteCommentCascade(childId);
    }

    // 2. Si el comentario tiene un padre, eliminar referencia en el padre
    //const parentComment = await Comment.findOne({ responses: commentId });

    /* if (parentComment) {
      await Comment.findByIdAndUpdate(parentComment._id, {
        $pull: { responses: commentId },
        $inc: { totalResponses: -1 },
      });
    } */

    // 3. Eliminar el comentario actual
    await Comment.findByIdAndDelete(commentId);
    this.totalReplies= this.totalReplies-1;
    return true;
  }

  async deleteComment(postCommentId: string, commentId: string) {
    let post = await Post.findById(postCommentId);

    if (!post) throw new Error("Post doesnt exists");

    const comment = await Comment.findById(commentId)

    this.totalReplies=comment.totalReplies

    if (!comment) throw new Error("Comment doesnt exists");

    const deleteComment = await this.deleteCommentCascade(commentId)
    
    if(deleteComment){

         comment.totalReplies = this.totalReplies
         await comment.save()
    }
    

    return JSON.parse(JSON.stringify(comment));
  }

  async getPostComments() {
    let post = await Post.findById(this._id);

    if (!post) throw new Error("Post doesnt exists");

    await post.save();

    return JSON.parse(JSON.stringify(post));
  }

  async delete(filter: any | null) {
    let post;
    if (filter) post = await Post.findOneAndDelete(filter).lean();
    else post = await Post.findByIdAndDelete(this._id).lean();

    return JSON.parse(JSON.stringify(post));
  }

  async getCommentById() {
    const posts = await Post.findById(this._id).lean();

    return JSON.parse(JSON.stringify(posts));
  }

   async getCommentReplies(filter: { title?: string; author?: string ,offset?:number} | null) {
    const replies = await Comment.findById(this._id,{
      ...filter,
    })
       // llena los dato del autor del post
      .populate({
        path: "replies",
        options: { sort: "-createdAt" }, // comentarios ordenados por fecha
        populate: {
          path: "user",
          select: "_id username avatar", // separar con espacios, no comas
        },
      })
      .lean(); // devuelve objetos planos, no documentos de Mongoose
      if(!replies) throw new Error("Error trying to feetch replies from db");
      
    return JSON.parse(JSON.stringify(replies));
  }
  async getByFilter(filter: { title?: string; author?: string } | null) {
    const posts = await Comment.find({
      ...filter,
    })
      .sort("-createdAt")
      .populate("author") // llena los datos del autor del post
      .populate({
        path: "comments",
        options: { sort: "-createdAt" }, // comentarios ordenados por fecha
        populate: {
          path: "user",
          select: "_id username avatar", // separar con espacios, no comas
        },
      })
      .lean(); // devuelve objetos planos, no documentos de Mongoose

    return JSON.parse(JSON.stringify(posts));
  }

  async like(userId: string, like?: boolean) {
    // const addOrRemove = like ? '$addToSet' : '$pull';
    let post;
    if (like) {
      post = await Comment.findOneAndUpdate(
        { _id: this._id, likedUsers: { $ne: userId } },
        {
          $inc: { likes: 1 },
          $addToSet: { likedUsers: userId },
        },
        { new: true }
      );
    } else {
      post = await Comment.findOneAndUpdate(
        { _id: this._id, likedUsers: userId },
        {
          $inc: { likes: -1 },
          $pull: { likedUsers: userId },
        },
        { new: true }
      );
    }

    if (!post) throw new Error("No se encontro el post ");

    return JSON.parse(JSON.stringify(post));
  }

  async dislike(userId: string, disliked?: boolean) {
    // const addOrRemove = like ? '$addToSet' : '$pull';
    let post;
    if (disliked) {
      post = await Post.findByIdAndUpdate(
        this._id,
        {
          $inc: { dislikes: 1 },
          $addToSet: { dislikedUsers: userId },
        },
        { new: true }
      );
    } else {
      post = await Post.findByIdAndUpdate(
        this._id,
        {
          $inc: { dislikes: -1 },
          $pull: { dislikedUsers: userId },
        },
        { new: true }
      );
    }

    return JSON.parse(JSON.stringify(post));
  }

  /* async create() {
    // Lógica de registro de usuario

    const newPost = new Post({
      author: this.author,

      content: this.content,
    });
    await newPost.save();

    // Populate manualmente y convertir a objeto plano
    await newPost.populate("author");

    const postPlain = newPost.toObject(); // convierte a objeto simple

    // Si lo vas a pasar a un Client Component de Next.js:
    return JSON.parse(JSON.stringify(postPlain));
  } */
}

export default CommentService;
