'use server'
import { CreatePostFormSchema,FormState } from "@/lib/validations/posts"
import pb from "@/database/pockebase"
import { connectDB } from '@/lib/database/mongo'

import PostService from "../service/Post"
await connectDB()



export async function deletePost(
  postId:string
) {
    
    try {
        
       
      const postService = new PostService({_id:postId})

      const posts =await  postService.delete(null)

      return posts

    } catch (error) {
        console.log(error)

        return {
            error
        }
    }
    
}


export async function getPostById(
  postId:string
) {
    
    try {
        
       
      const postService = new PostService({_id:postId})

      const posts =await  postService.getPostById()

      return posts

    } catch (error) {
        console.log(error)

        return {
            error
        }
    }
    
}

export async function getPosts(
  filter:{title:string,date:Date,}
  ,page:number
  ,limit:number
  ,order:string
) {
    
    try {
        
       
      const postService = new PostService({})

      const posts = postService.getByFilter(null)

      return posts
    } catch (error) {
        console.log(error)

        return {
            error
        }
    }
    
}


export async function likePost(
  postId:string,
  userId:string,
  like?:boolean
) {
    
    try {
        

      console.log("likePost action called with:", postId, userId, like);
       
      const postService = new PostService({_id:postId})

      const post = await postService.like(userId,like)

     // return posts

     return post
     
    } catch (error) {
        console.log(error)

        return {
            error
        }
    }
    
}





export async function createPost(state:FormState,formData:FormData) {
 

  //console.log(formData.get("title"),formData.get("body"))
  
  try {
      // 1️⃣ Validar campos

      const validatedFields = CreatePostFormSchema.safeParse({
        content: formData.get('body'),
        author: formData.get('author')
      })
  
      console.log("asdiasdkajsdlasd123")
      if (!validatedFields.success) {
        return {
          errors: validatedFields.error.flatten().fieldErrors,
        }
      }
  
      console.log("asdlakjsdkajsdalsdalskasd")

      const { content,author } = validatedFields.data
  
      
      const postService = new PostService({
        
        content,
        author
      })

      const post =await postService.create()

      console.log("Post creado:", post);

      return {
        data:post,
        message:"your Post has been created successfully"
      } 
      // 4️⃣ Redirigir al dashboard
     
    } catch (error) {
        
        console.log(error,"errror al ntentar agregar un post ")
      // Otro tipo de error
      return {
        errors: {
          general: ['Ocurrió un error inesperado. Intenta de nuevo.'],
        },
      }
    }
    
}