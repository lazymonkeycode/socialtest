'use client'

import { useUser } from '@/app/context/UserContext'
import { login } from '@/app/actions/auth'
import { useActionState } from 'react'
import { useUserStore } from '@/app/store/userStore'

type UserError = {
  email?: string[]
  password?: string[]
  server?: string[]
}

type State = {
  errors: Partial<UserError>
  message?: string
}


export default function SignInForm() {
  /* const { setUser } = useUser() as any
 */
  const {setUser,setToken} = useUserStore()
  const [state, formAction, isPending] = useActionState(
    async (prevState: any, formData: FormData) => {

        console.log(formData)
      
      const res = await login(prevState, formData)

     
      if(res && res.data && res.token){

        const token = res?.token
        const {username,email,role,_id} = res?.data
        
        setUser({
          username,
          email,
          _id,
          role
        }) 

        setToken(token ?? "")
        // opcional: redirigir
         window.location.href = '/'
      }

      return res
    },
    {errors:{}}
  )

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <form
        action={formAction} // <- aquí va la magia
        className="w-full max-w-md bg-white p-8 rounded-xl shadow-md space-y-6"
      >
        <h1 className="text-2xl font-semibold text-gray-800 text-center">
          Login
        </h1>

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            id="email"
            name="email"
            placeholder="tu@email.com"
            type="email"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {Array.isArray((state?.errors as any)?.email) && (
              <p className="mt-1 text-sm text-red-600">{(state?.errors as any).email.join(', ')}</p>
            )}
        </div>

        {/* Password */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
            Contraseña
          </label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="••••••••"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {Array.isArray((state?.errors as Partial<UserError>)?.password) && (
              <ul className="mt-2 text-sm text-red-600 list-disc list-inside">
                {((state?.errors as Partial<UserError>)?.password || []).map((error: string) => (
                  <li key={error}>- {error}</li>
                ))}
              </ul>
            )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium py-2.5 rounded-md transition-colors"
        >
          {isPending ? 'Iniciando sesión...' : 'Entrar'}
        </button>

        <p className="text-center text-sm text-gray-600">
          ¿No tienes una cuenta?{' '}
          <a href="/auth/signup" className="font-medium text-blue-600 hover:underline">
            Inicia sesión
          </a>
        </p>
      </form>
    </div>
  )
}
