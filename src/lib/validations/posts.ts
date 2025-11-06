import { z } from 'zod'
 
export const CreatePostFormSchema = z.object({

  title: z.string().trim(),
  body: z
    .string()
    .trim(),
})
 



 


export type FormState =
  | {
      errors?: {
        general?: string[]

        title?: string[]
        body?: string[]
       
      }
      data?:{
        id:string,
        title:string,
        body:string,
        createAt:Date,
      }
      message?: string
    }
  | undefined


