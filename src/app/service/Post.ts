
import { th } from 'zod/locales'
import Post from '../../lib/database/schemas/post'
import { Post as PostDef } from '../types/post'

class PostService {
    _id: string | undefined
    title:string | undefined
    content:string | undefined
    author:string | undefined
    createdAt:Date | undefined

    constructor(post:PostDef) {
        
        this._id = post._id || ""
        this.author = post.author
        this.title = post.title
        this.content = post.content
        this.createdAt = post.createAt || new Date()
    }
    

    async getByFilter(filter:{title?:string,author?:string}|null) {
        
        
         const posts = await Post.find({
          ...filter,
          
        })

        return posts

    }


    async create() {
        // Lógica de registro de usuario
        const existingPost = await Post.findOne({ title:this.title });
        
        if (existingPost) {
            throw new Error('exists: you already has a post with this title');
        }
    
        const newPost = new Post({
            author:this.author,
            title:this.title,
            content:this.content
        });
        await newPost.save();
        return {
            ...newPost,
            author:newPost.author.toString(),
            _id:newPost._id.toString(),
            
        }
    }   
}

export default PostService