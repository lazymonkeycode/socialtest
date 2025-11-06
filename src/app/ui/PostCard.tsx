"use client";

export default function PostCard({ post }) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-4 mb-6 border border-gray-200 dark:border-gray-800">
      {/* Header del post */}
      <div className="flex items-center mb-3">
        <img
          src={post.avatar}
          alt={post.user}
          className="w-10 h-10 rounded-full mr-3"
        />
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white">{post.user}</h3>
          <p className="text-sm text-gray-500">{post.time}</p>
        </div>
      </div>

      {/* Contenido del post */}
      <p className="text-gray-800 dark:text-gray-200 mb-3">{post.content}</p>

      {post.image && (
        <div className="rounded-lg overflow-hidden">
          <img
            src={post.image}
            alt="Post image"
            className="w-full object-cover"
          />
        </div>
      )}

      {/* Acciones */}
      <div className="flex justify-between text-gray-500 mt-4 text-sm">
        <button className="hover:text-blue-500 transition">👍 Me gusta</button>
        <button className="hover:text-blue-500 transition">💬 Comentar</button>
        <button className="hover:text-blue-500 transition">↗️ Compartir</button>
      </div>
    </div>
  );
}
