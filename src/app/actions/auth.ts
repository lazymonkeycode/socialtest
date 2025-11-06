"use server"
import { LoginFormSchema,SignupFormSchema, FormState } from '@/lib/validations/auth'
import { createSession } from '@/lib/session'
import { redirect } from 'next/navigation'
import pb from '../../database/pockebase'
import { connectDB } from '@/lib/database/mongo'
import { deleteSession } from '@/lib/session'
import User from '@/lib/database/schemas/user'

await connectDB()

export async function login(state: FormState, formData: FormData) {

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
    
    const mongoUser = await User.findOne({email})

    if(!mongoUser) return {
        error: "no user found in mongo database",
      }

    // 2️⃣ Intentar autenticación en PocketBase
    const authData = await pb.collection('users').authWithPassword(email, password)

 

    if (!authData?.record) {
      return {
        errors: { general: ['No se pudo autenticar al usuario.'] },
      }
    }
    console.log('✅ Usuario autenticado:', authData.record)
    

    const user = {
      _id:mongoUser._id.toString(),
      id: authData.record.id,
      email: authData.record.email,
      username: authData.record.username,
      role: authData.record.role,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 días
    }
    // 3️⃣ Crear sesión (ej. guardada en cookie)
    await createSession(user)

    return user
    // 4️⃣ Redirigir al dashboard
   
  } catch (error) {
    // 🧠 PocketBase lanza un error con un mensaje legible
    console.error('Error al autenticar:', error)
        console.error('Error al autenticar:', error.response)


    // Si el error viene de PocketBase
    if (error?.status === 400) {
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
        general: ['Ocurrió un error inesperado. Intenta de nuevo.'],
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

    const user = await pb.collection('users').create({
      username,
      email,
      password,
      emailVisibility: true,
      passwordConfirm: password,
      role: 'admin',
    })


     const mongoUser = new User({
      username,
      email,
      password:password,
      role:"user"
    })

    console.log(mongoUser)

    await mongoUser.save() 
    
    console.log('✅ Usuario creado:', user)

    const authData = await pb.collection('users').authWithPassword(email, password)

    await createSession({
      _id:mongoUser._id.toString(),
      id: authData.record.id,
      email: authData.record.email,
      username: authData.record.username,
      role:authData.record.role,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 días
    })

   
    
  } catch (error: any ) {
    console.error('❌ Error al registrar usuario:', error)

    // 🧠 PocketBase devuelve un error estructurado si el email ya existe o no es válido
    if (error?.status === 400 && error?.data?.data) {
      const fieldErrors: Record<string, string[]> = {}

      for (const [key, value] of Object.entries(error.data.data)) {
        fieldErrors[key] = [(value as any).message || 'Campo inválido']
      }

      return {
        errors: fieldErrors,
      }
    }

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


