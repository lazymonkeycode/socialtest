"use server"
import { LoginFormSchema, SignupFormSchema, FormState } from '@/lib/validations/auth'
import { createSession } from '@/lib/session'
import { redirect } from 'next/navigation'
import pb from '../../database/pockebase'
import { connectDB } from '@/lib/database/mongo'
import { deleteSession } from '@/lib/session'
import User from '@/lib/database/schemas/user'
import UserService from '@/app/service/User'
await connectDB()



export async function login(state: FormState, formData: FormData):Promise<FormState> {

  console.log(formData.get("email"))
  try {
    // 1️⃣ Validar campos
    const validatedFields = LoginFormSchema.safeParse({
      email: formData.get('email'),
      password: formData.get('password'),
    })

    if (!validatedFields.success) {
      return {
        errors: validatedFields.error.flatten().fieldErrors,
      }
    }

    const { email, password } = validatedFields.data

    console.log('➡️ Autenticando usuario:', email)

    // 2️⃣ DB logic to authenticate user
    const userService = new UserService({  email, password })

    const user = await userService.login()

    if(!user) throw new Error("User not found");
    

    // 3️⃣ Crear sesión (ej. guardada en cookie)
    const token = await createSession({
      ...user,
     expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 días expiresAt:
    })
    
    if(!token) throw new Error("cant access cookie session");
    
    return {
      data:user,
      token
    }
    // 4️⃣ Redirigir al dashboard

  } catch (error: any) {
    // 🧠 PocketBase lanza un error con un mensaje legible
    console.error('Error al autenticar:', error)
    console.error('Error al autenticar:', error.response)

    if (error.message?.includes('credentials')) {
      return {
        errors: {
          email: ['Email o contraseña incorrectos.'],
          password: ['Email o contraseña incorrectos.'],
        },
      }
    }


    // Otro tipo de error
    return {
      errors: {
        server: ['Ocurrió un error inesperado. Intenta de nuevo.'],
      },
    }
  }

  redirect('/dashboard')
}



export async function signup(state: FormState, formData: FormData) {
  try {
    // 1️⃣ Validar los campos del formulario
    const validatedFields = SignupFormSchema.safeParse({
      username: formData.get('username'),
      email: formData.get('email'),
      password: formData.get('password'),
    })

    if (!validatedFields.success) {
      return {
        errors: validatedFields.error.flatten().fieldErrors,
      }
    }

    const { username, email, password } = validatedFields.data

    console.log('➡️ Registrando usuario:', email)



    // 2️⃣ DB logic to authenticate user
    
    const userService = new UserService({ username, email, password, role: 'admin' })


    const user =await userService.register()

    //const authData = await pb.collection('users').authWithPassword(email, password)

    //console.log(user)

      await createSession({
        ...user,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 días
      })


    /*  await createSession({
       _id: mongoUser._id.toString(),
       id: authData.record.id,
       email: authData.record.email,
       username: authData.record.username,
       role: authData.record.role,
       
     }) */

       return {
        data:user,
        message:"user registered successfully"
       }


  } catch (error: any) {
    console.error('❌ Error al registrar usuario:', error)

    

    // 🔄 Error genérico
    return {
      errors: {
        general: ['Ocurrió un error al crear el usuario. Intenta nuevamente.'],
      },
    }
  }

  redirect('/dashboard')
}





export async function logout() {
  await deleteSession()
  redirect('/auth/login')
}


