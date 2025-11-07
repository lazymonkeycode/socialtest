'use server'
import { CreatePostFormSchema,FormState } from "@/lib/validations/posts"
import pb from "@/database/pockebase"
import { connectDB } from '@/lib/database/mongo'

import PostService from "../service/Post"
await connectDB()



export async function getPosts(
  filter:{title:string,date:Date,}
  ,page:number
  ,limit:number
  ,order:string
) {
    
    try {
        
       
      const postService = new PostService({})

      postService.getByFilter(null)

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
        title: formData.get('title'),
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

      const { title,content,author } = validatedFields.data
  
      
      const postService = new PostService({
        title,
        content,
        author
      })

      const post = postService.create()

    /*  return {
        data:post,
        message:"your Post has been created successfully"
      } */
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