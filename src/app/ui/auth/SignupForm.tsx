"use client"
import { useActionState } from "react"
import { signup } from "@/app/actions/auth"
import { useUser } from "@/app/context/UserContext"

type SignupErrors = {
  username?: string[]
  email?: string[]
  password?: string[]
}

type ActionState = {
  errors?: SignupErrors
  
} | null

function hasFieldErrors(errors: SignupErrors | { general: string[] } | undefined): errors is SignupErrors {
  return !!errors && ('username' in errors || 'email' in errors || 'password' in errors)
}

export default function SignupForm() {


    const userContext = useUser()


      const [state, action, pending] = useActionState(async (state: ActionState, formData: FormData) => {
              const res = await signup(state || {}, formData)

              console.log(res)

              if (!res.errors) {

               // userContext?.setUser(res.data,)
                  window.location.href = '/dashboard'
              }
      
              return {
                errors: hasFieldErrors(res?.errors) ? res.errors : {}
              }
          },
          null)
    
  return (
    <form
        action={action}
        className="w-full max-w-md bg-white p-8 rounded-xl shadow-md space-y-6"
      >
        <h1 className="text-2xl font-semibold text-gray-800 text-center">
          Crear cuenta
        </h1>

        {/* Name */}
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Nombre
          </label>
          <input
            type='text'
            id="username"
            name="username"
            placeholder="Tu nombre"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {state?.errors?.username && state.errors.username.length > 0 && (
            <p className="mt-1 text-sm text-red-600">{state.errors.username.join(', ')}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Email
          </label>
          <input
            id="email"
            name="email"
            placeholder="tu@email.com"
            type="email"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {state?.errors?.email && state.errors.email.length > 0 && (
            <p className="mt-1 text-sm text-red-600">{state.errors.email.join(', ')}</p>
          )}
        </div>

        {/* Password */}
        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Contraseña
          </label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="••••••••"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {state?.errors?.password && state.errors.password.length > 0 && (
            <div className="mt-2 text-sm text-red-600">
              <p>La contraseña debe:</p>
              <ul className="list-disc list-inside">
                {state.errors.password.map((error: string) => (
                  <li key={error}>- {error}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Submit Button */}
        <button
          disabled={pending}
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium py-2.5 rounded-md transition-colors"
        >
          {pending ? 'Creando cuenta...' : 'Registrarme'}
        </button>

        {/* Opcional: enlace a login */}
        <p className="text-center text-sm text-gray-600">
          ¿Ya tienes una cuenta?{' '}
          <a
            href="/auth/login"
            className="font-medium text-blue-600 hover:underline"
          >
            Inicia sesión
          </a>
        </p>
      </form>
  )
}
