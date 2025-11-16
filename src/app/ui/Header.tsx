"use client"
import React, { useState } from "react";
import { Bell, User, LogOut } from "lucide-react"; // usa lucide-react o react-icons
import { useUser } from "../context/UserContext"; // tu hook del contexto
import NotificationBell from "./NotificationBell";
import { logout } from "../actions/auth";
import {useSocket} from "../context/SocketContext";


export function Header() {
  
  const userContext = useUser();
  const [showMenu, setShowMenu] = useState(false);
  
  //const [notifications] = useState(3); // ejemplo: 3 notificaciones
  const SocketContext = useSocket();
  const toggleMenu = () => setShowMenu((prev) => !prev);

   // determine a safe display name (ensure it's a string before rendering)
  const displayName = typeof userContext?.currentUser?.username === "string"
    ? userContext!.currentUser!.username
    : "Invitado";


  const handleLogout =async () => {
    // aquí puedes limpiar el usuario o llamar a tu API
    userContext?.setUser(null,null)
    await logout()
    
    SocketContext?.socket.current?.disconnect()
                  
  };
 // console.log(currentUser)

  if(!userContext?.currentUser) return 
  return (
    <header className="bg-white border-b shadow-sm px-6 py-3 flex justify-between items-center">
      {/* Logo o título */}
      <h1 className="text-xl font-semibold text-gray-800">Mi App</h1>

      <div className="flex items-center gap-4 relative">
        {/* Notificaciones */}
        {/* <div className="relative cursor-pointer">
          <Bell className="w-6 h-6 text-gray-700 hover:text-gray-900" />
          {notifications > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
              {notifications}
            </span>
          )}
        </div> */}
        <NotificationBell></NotificationBell>

        {/* Usuario */}
        <div className="relative">
          <button
            onClick={toggleMenu}
            className="flex items-center gap-2 cursor-pointer focus:outline-none"
          >
            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-gray-700" />
            </div>
            <span className="hidden sm:block text-gray-800 font-medium">
              {displayName} {SocketContext.online ? "on" : "off"}
            </span>
          </button>

          {/* Menú desplegable */}
          {showMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white border rounded-md shadow-lg z-50">
              <button
                className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
              
              onClick={()=>{
                window.location.href="/user/"+displayName
              }}
              >
                <User className="w-4 h-4" />
                Perfil
              </button>
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center gap-2 text-red-500"
              >
                <LogOut className="w-4 h-4" />
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
