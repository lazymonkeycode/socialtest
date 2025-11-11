
import { th } from 'zod/locales'
import Post from '../../lib/database/schemas/post'
import { Post as PostDef } from '../types/post'

class PostService {
    _id: string | undefined
    title: string | undefined
    content: string | undefined
    author: string | undefined
    createdAt: Date | undefined

    constructor(post: PostDef) {

        this._id = post._id || ""
        this.author = post.author
        this.title = post.title
        this.content = post.content
        this.createdAt = post.createAt || new Date()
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

        }).sort("-createdAt").populate("author").lean()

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