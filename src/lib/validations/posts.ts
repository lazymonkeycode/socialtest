import { z } from 'zod'
import { Post } from '@/app/types/post'





export const CreatePostFormSchema = z.object({

  title: z.string().trim(),
  content: z
    .string()
    .trim(),
  author:z.string().trim()
})
 



 


export type FormState =
  | {
      errors?: {
        general?: string[]
        title?: string[]
        content?: string[]
        author?:string[]
      }
      data?:Post
      message?: string
    }
  | undefined


