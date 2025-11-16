
import Post from '../../lib/database/schemas/post'
import { Post as PostDef } from '../types/post'
import Comment from '@/lib/database/schemas/comment'
class PostService {
    _id: string | undefined
    title: string | undefined
    content: string | undefined
    author: string | undefined
    createdAt: Date | undefined
    comments:any[] | undefined

    constructor(post: PostDef) {

        this._id = post._id || ""
        this.author = post.author
        this.title = post.title
        this.content = post.content
        this.createdAt = post.createAt || new Date()
        this.comments =post.comments || []
    }

   async addComment(data:any) {

        let post = await Post.findById(this._id)
       
        if (!post) throw new Error("Post doesnt exists");
         
        const comment = new Comment({
            ...data
        })

        post.comments.push(comment._id)
        post.totalComments=post.totalComments+1
        await comment.save()
        await post.save() 


         // Popular el user
        await comment.populate({path:"user",select:"_id username avatar"});

        return JSON.parse(JSON.stringify(comment));

    }


    async deleteComment(parentCommentId:string,commnetId:string) {

        let post = await Post.findById(this._id)
       
        if (!post) throw new Error("Post doesnt exists");
         
        const comment = new Comment({
            ...data
        })

        post.comments.push(comment._id)
        post.totalComments=post.totalComments+1
        await comment.save()
        await post.save() 


         // Popular el user
        await comment.populate({path:"user",select:"_id username avatar"});

        return JSON.parse(JSON.stringify(comment));

    }


     async getPostComments() {

        let post = await Post.findById(this._id)
       
        if (!post) throw new Error("Post doesnt exists");
         
       
        
        await post.save() 


        return JSON.parse(JSON.stringify(post));

    }


    async delete(filter: any | null) {

        let post
        if (filter) post = await Post.findOneAndDelete(filter).lean()

        else post = await Post.findByIdAndDelete(this._id).lean()

        return JSON.parse(JSON.stringify(post));

    }

    async getPostById() {


        const posts = await Post.findById(this._id).lean()

        return JSON.parse(JSON.stringify(posts));

    }
    async getByFilter(filter: { title?: string, author?: string } | null) {


      const posts = await Post.find({
  ...filter,
},)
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

            post = await Post.findOneAndUpdate({ _id: this._id, likedUsers: { $ne: userId } }, {
                $inc: { likes: 1 },
                $addToSet: { likedUsers: userId }

            },
                { new: true }
            )
        } else {
            post = await Post.findOneAndUpdate({ _id: this._id, likedUsers: userId }, {
                $inc: { likes: -1 },
                $pull: { likedUsers: userId }
            }, { new: true })
        }


        if (!post) throw new Error("No se encontro el post ");


        return JSON.parse(JSON.stringify(post));

    }


    async dislike(userId: string, disliked?: boolean) {

        // const addOrRemove = like ? '$addToSet' : '$pull';
        let post;
        if (disliked) {
            post = await Post.findByIdAndUpdate(this._id, {
                $inc: { dislikes: 1 },
                $addToSet: { dislikedUsers: userId }

            }, { new: true })
        } else {
            post = await Post.findByIdAndUpdate(this._id, {
                $inc: { dislikes: -1 },
                $pull: { dislikedUsers: userId }
            }, { new: true })
        }




        return JSON.parse(JSON.stringify(post));

    }



    async create() {
        // Lógica de registro de usuario

        const newPost = new Post({
            author: this.author,

            content: this.content
        });
        await newPost.save();

        // Populate manualmente y convertir a objeto plano
        await newPost.populate("author");

        const postPlain = newPost.toObject(); // convierte a objeto simple

        // Si lo vas a pasar a un Client Component de Next.js:
        return JSON.parse(JSON.stringify(postPlain));
    }
}

export default PostService