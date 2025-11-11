"use client";
import { useState,useEffect } from "react";
import NotificationPopup from "./NotificationPopup";
import { useUser } from "../context/UserContext"; // tu hook del contexto
import { useNotificationsStore } from "../store/notificationStore";
import { getNotifications } from "../actions/users";

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const userContext = useUser();
  
  const togglePopup = () => setOpen((prev) => !prev);
  const {notifications,setNotifications}  = useNotificationsStore()
  // Notificaciones de prueba
   const notificationsLabels = [
    { id: 1, text: "María comentó tu publicación 💬" },
    { id: 2, text: "Juan empezó a seguirte 👤" },
    { id: 3, text: "Tienes 3 nuevos 'me gusta' ❤️" },
  ]; 

  useEffect(() => {
     async function fetchNotifications(){
            if(!userContext?.currentUser ) return;
            const response = await getNotifications(String(userContext?.currentUser._id));
            if(response && 'data' in response){
                console.log(response.data,"notifications from context")
                const flwrs = response.data as any[];
                setNotifications(flwrs);
            }       
        }
      fetchNotifications()
  
    return () => {
    
    }
  }, [])
  
  const unreadCount = notifications.reduce((acc,curr)=> acc+= !curr.read ?1 :0 ,0)

  return (
    <div className="relative">
      {/* Botón de campana */}
      <button
        onClick={togglePopup}
        className="relative p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition"
      >
        <span className="text-2xl">🔔</span>
        {
          unreadCount>0 ? (<span className="absolute top-1 right-1 bg-red-500 text-white text-xs px-1.5 rounded-full">
            {unreadCount}
        </span>) : (<></>)
        }
      </button>

      {/* Popup */}
      {open && <NotificationPopup notifications ={notifications}  />}
    </div>
  );
}
