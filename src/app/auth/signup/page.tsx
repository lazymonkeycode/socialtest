'use client'

import { useActionState } from 'react'
import SignupForm from '@/app/ui/auth/SignupForm'


export default function SignupFormPage() {

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <SignupForm></SignupForm>
    </div>
  )
}
