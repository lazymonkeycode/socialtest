'use client'

import { useState } from 'react'
import { ChevronDown, LogOut } from 'lucide-react'
import { logout } from '../actions/auth'
import { useUser } from '@/app/context/UserContext'
interface NavbarProps {
  userName: string
  user: any
}

export default function Navbar() {
  const [open, setOpen] = useState(false)

      const userContext = useUser();
  
  return (
    <header className="w-full bg-white border-b shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-3 flex justify-between items-center">
        {/* Logo o título */}
        <h1 className="text-xl font-semibold text-gray-800">EduPanel Admin</h1>

        {/* User dropdown */}
          <p>{userContext.currentUser?.email}</p>
        <div className="relative">
          <button
            onClick={() => setOpen(!open)}
            className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 transition px-3 py-2 rounded-md"
          >
            <span className="text-gray-800 font-medium">{userContext.currentUser?.username}</span>
            <ChevronDown
              className={`w-4 h-4 text-gray-600 transition-transform ${
                open ? 'rotate-180' : ''
              }`}
            />
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-40 bg-white rounded-md shadow-lg border z-50">
              <button
                onClick={async () => {
                  setOpen(false)
                  await logout()
                }}
                className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                <LogOut className="w-4 h-4 text-gray-500" />
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
