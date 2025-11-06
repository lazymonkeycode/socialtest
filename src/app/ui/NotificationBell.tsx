"use client";
import { useState } from "react";
import NotificationPopup from "./NotificationPopup";

export default function NotificationBell() {
  const [open, setOpen] = useState(false);

  const togglePopup = () => setOpen((prev) => !prev);

  // Notificaciones de prueba
  const notifications = [
    { id: 1, text: "María comentó tu publicación 💬" },
    { id: 2, text: "Juan empezó a seguirte 👤" },
    { id: 3, text: "Tienes 3 nuevos 'me gusta' ❤️" },
  ];

  return (
    <div className="relative">
      {/* Botón de campana */}
      <button
        onClick={togglePopup}
        className="relative p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition"
      >
        <span className="text-2xl">🔔</span>
        <span className="absolute top-1 right-1 bg-red-500 text-white text-xs px-1.5 rounded-full">
          {notifications.length}
        </span>
      </button>

      {/* Popup */}
      {open && <NotificationPopup notifications={notifications} />}
    </div>
  );
}
