"use client"
import React, { useContext, useState } from "react";
import { Bell, User, LogOut } from "lucide-react"; // usa lucide-react o react-icons
import { useUser } from "../context/UserContext"; // tu hook del contexto
import NotificationBell from "./NotificationBell";
import { logout } from "../actions/auth";
import {useSocket} from "../context/SocketContext";
import { useUserStore } from "../store/userStore";


export function Header() {
  
  const userContext = useUserStore();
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
        
        <NotificationBell></NotificationBell>

        {/* Usuario */}
        <div className="relative">
          <button
            onClick={toggleMenu}
            className="flex items-center gap-2 cursor-pointer focus:outline-none"
          >
           <div className="relative w-8 h-8">
  <img
    className="w-8 h-8 rounded-full object-cover"
    src={userContext.currentUser.avatar}
  />

  {/* STATUS DOT */}
  <span
    className={`
      absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white
      ${SocketContext.online  ? "bg-green-500" : "bg-red-500"}
    `}
  />

  {/* ANIMATION PULSE */}
  <span
    className={`
      absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-transparent
      animate-ping
      ${SocketContext.online  ? "bg-green-400" : "bg-red-400"}
    `}
  />

 
</div>


             <span>{userContext.currentUser.username}</span>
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
