'use server'
import Post from "@/lib/database/schemas/post"
import { CreatePostFormSchema,FormState } from "@/lib/validations/posts"
import pb from "@/database/pockebase"
import { connectDB } from '@/lib/database/mongo'


await connectDB()



export async function getPosts(filter,page,limit,order) {
    
    try {
        
        const posts = await Post.find()

        return posts

    } catch (error) {
        console.log(error)

        return {
            error
        }
    }
    
}

type  statePost = {
    title:String,
    body:String
}

export async function createPost(state,formData) {
 

  console.log(formData.get("title"),formData.get("body"))
  try {
      // 1️⃣ Validar campos

     
      const validatedFields = CreatePostFormSchema.safeParse({
        title: formData.get('title'),
        body: formData.get('body'),
      })
  
      if (!validatedFields.success) {
        return {
          errors: validatedFields.error.flatten().fieldErrors,
        }
      }
  
      const { title,body } = validatedFields.data
  
       console.log(formData,"server formdata")
     


       const  post = new Post({
        title,
        content:body
       })

       await post.save()
     // await post.save() 



     console.log(post)

      return {
        data:{},
        message:"post has been created successfully"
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