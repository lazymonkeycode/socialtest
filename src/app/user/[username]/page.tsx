"use client";
import { useState } from "react";
import PostCard from "@/app/ui/post/PostCard"; // tu componente existente

export default function ProfilePage({ params }) {
  const [activeTab, setActiveTab] = useState("posts");
  const [isFriend, setIsFriend] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);

  // Ejemplo de usuario simulado
  const user = {
    username: params.username,
    name: "Juan Pérez",
    avatar: "https://i.pravatar.cc/150?img=12",
    banner: "https://images.unsplash.com/photo-1503264116251-35a269479413?auto=format&fit=crop&w=1200&q=60",
    bio: "Desarrollador fullstack 💻 | Apasionado por la tecnología 🚀",
    location: "Buenos Aires, Argentina",
    joined: "Junio 2023",
    followers: 124,
    following: 85,
  };

  // Ejemplo de publicaciones
  const posts = [
    {
      id: 1,
      user: user.name,
      avatar: user.avatar,
      time: "Hace 2h",
      content: "Hoy estuve trabajando en un nuevo proyecto con Next.js 🔥",
      image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&w=800&q=60",
      comments: [],
    },
    {
      id: 2,
      user: user.name,
      avatar: user.avatar,
      time: "Ayer",
      content: "Una buena taza de café ☕ y a programar.",
      comments: [],
    },
  ];

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      {/* Banner */}
      <div className="relative w-full h-48 md:h-64 bg-gray-300">
        <img
          src={user.banner}
          alt="Banner"
          className="object-cover w-full h-full"
        />
        {/* Avatar */}
        <div className="absolute -bottom-12 left-6 flex items-end gap-4">
          <img
            src={user.avatar}
            alt={user.name}
            className="w-24 h-24 rounded-full border-4 border-white dark:border-gray-900"
          />
          <div className="mt-14">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {user.name}
            </h1>
            <p className="text-gray-500">@{user.username}</p>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="mt-16 px-6 flex flex-col md:flex-row md:justify-between">
        <div className="max-w-xl">
          <p className="text-gray-800 dark:text-gray-300 mb-2">{user.bio}</p>
          <p className="text-sm text-gray-500">📍 {user.location}</p>
          <p className="text-sm text-gray-500">📅 Se unió en {user.joined}</p>
        </div>

        {/* Botones de acción */}
        <div className="flex gap-3 mt-4 md:mt-0">
          <button
            onClick={() => setIsFriend((p) => !p)}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              isFriend
                ? "bg-green-600 text-white"
                : "bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600"
            }`}
          >
            {isFriend ? "✅ Amigos" : "➕ Añadir amigo"}
          </button>
          <button
            onClick={() => setIsFollowing((p) => !p)}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              isFollowing
                ? "bg-blue-600 text-white"
                : "bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600"
            }`}
          >
            {isFollowing ? "Siguiendo" : "Seguir"}
          </button>
          <button className="px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition text-gray-800 dark:text-gray-200">
            💬 Mensaje
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 border-b border-gray-300 dark:border-gray-700 px-6">
        <div className="flex gap-6">
          <button
            className={`pb-2 text-sm md:text-base font-medium ${
              activeTab === "posts"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            }`}
            onClick={() => setActiveTab("posts")}
          >
            📰 Publicaciones
          </button>
          <button
            className={`pb-2 text-sm md:text-base font-medium ${
              activeTab === "activity"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            }`}
            onClick={() => setActiveTab("activity")}
          >
            ⚡ Actividad
          </button>
        </div>
      </div>

      {/* Contenido de pestañas */}
      <div className="px-6 mt-6">
        {activeTab === "posts" ? (
          <div className="space-y-6">
            {posts.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow text-gray-800 dark:text-gray-200">
            <h2 className="text-lg font-semibold mb-3">Actividad reciente</h2>
            <ul className="space-y-2 text-sm">
              <li>💬 Comentó en una publicación hace 2 horas</li>
              <li>❤️ Le gustó una publicación de @maria_dev</li>
              <li>👥 Siguió a @techguy</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
