
import { th } from 'zod/locales'
import Post from '../../lib/database/schemas/post'
import { Post as PostDef } from '../types/post'
import Room from '@/lib/database/schemas/room'


type MessageConstructor = {
    _id?:string,
    content?:string,
    from?:string,
    to?:string,
    createdAt?:Date,
}


class MessagesService {
    _id: string | undefined
    content: string | undefined
    from: string  | undefined
    to: string  | undefined

    constructor(message:MessageConstructor) {
        
        this._id = message._id || ""
        this.content = message.content
        this.from  =message.from || ""
        this.to = message.to || ""
    }
    

     async getRoomMessages(roomId:string) {
        
        
         const messages = await Room.findById(this._id).populate("messages").lean()

        return  JSON.parse(JSON.stringify(messages)); 

    }
    async getByFilter(filter:{title?:string,author?:string}|null) {
        
        
         const posts = await Post.find({
          ...filter,
          
        }).sort("-createdAt").populate("author").lean()

        return  JSON.parse(JSON.stringify(posts)); 

    }


     async like(userId:string,like?:boolean) {
        
        const addOrRemove = like ? '$addToSet' : '$pull';

         const post = await Post.findByIdAndUpdate(this._id,{
            $inc: { likes: like ? 1 : -1 },
            [addOrRemove]: { likedUsers: userId }
           
          }) 

        

        return  JSON.parse(JSON.stringify(post)); 

    }



    async create() {
        // Lógica de registro de usuario
     
        const newPost = new Post({
            author:this.author,
           
            content:this.content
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