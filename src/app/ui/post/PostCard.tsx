"use client";
import { useState, useRef, useEffect } from "react";

export default function PostCard({ post }) {
  const [showPopup, setShowPopup] = useState(false);
  const [liked, setLiked] = useState(false);
  const [animateLike, setAnimateLike] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState(post.comments || []);

  const popupRef = useRef(null);

  // Cerrar popup al hacer clic fuera
  useEffect(() => {
    function handleClickOutside(event) {
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        setShowPopup(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Manejar "Me gusta"
  const handleLike = () => {
    setLiked((prev) => !prev);
    setAnimateLike(true);
    setTimeout(() => setAnimateLike(false), 300);
  };

  // Manejar nuevo comentario
  const handleAddComment = () => {
    if (!commentText.trim()) return;
    setComments((prev) => [
      ...prev,
      { id: Date.now(), user: "Tú", text: commentText },
    ]);
    setCommentText("");
  };

  return (
    <div className="relative bg-white dark:bg-gray-900 rounded-lg shadow p-4 mb-6 border border-gray-200 dark:border-gray-800">
      {/* Header */}
      <div className="flex items-center mb-3 relative">
        <img
          src={post.avatar}
          alt={post.user}
          className="w-10 h-10 rounded-full mr-3 cursor-pointer hover:opacity-80 transition"
          onClick={() => setShowPopup((prev) => !prev)}
        />
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white">{post.user}</h3>
          <p className="text-sm text-gray-500">{post.time}</p>
        </div>

        {/* Popup */}
        {showPopup && (
          <div
            ref={popupRef}
            className="absolute top-12 left-0 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 w-48"
          >
            <ul className="text-sm text-gray-700 dark:text-gray-200">
              <li>
                <button
                onClick={()=>{

                  window.location.href="/user/"+post.user
                }}
                className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                  👤 Ver perfil
                </button>
              </li>
              <li>
                <button className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                  ➕ Seguir
                </button>
              </li>
              <li>
                <button className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                  📬 Ver publicaciones
                </button>
              </li>
              <li>
                <button className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition">
                  🚫 Denunciar
                </button>
              </li>
            </ul>
          </div>
        )}
      </div>

      {/* Contenido */}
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
        <button
          onClick={handleLike}
          className={`flex items-center gap-1 transition transform ${
            animateLike ? "scale-125" : "scale-100"
          } ${liked ? "text-red-500" : "hover:text-blue-500"}`}
        >
          {liked ? "❤️" : "👍"} {liked ? "Te gusta" : "Me gusta"}
        </button>

        <button
          onClick={() => setShowComments((prev) => !prev)}
          className="hover:text-blue-500 transition"
        >
          💬 Comentarios ({comments.length})
        </button>

        <button className="hover:text-blue-500 transition">↗️ Compartir</button>
      </div>

      {/* Sección de comentarios */}
      {showComments && (
        <div className="mt-4 border-t border-gray-200 dark:border-gray-700 pt-3">
          {/* Input */}
          <div className="flex items-start gap-2">
            <img
              src="https://i.pravatar.cc/40?img=5"
              alt="Tu avatar"
              className="w-8 h-8 rounded-full"
            />
            <div className="flex-1 relative">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Escribe un comentario... 😊"
                className="w-full resize-none p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none dark:bg-gray-800 dark:text-white"
                rows={2}
              />
              {/* Botón emoji simulado */}
              <button
                type="button"
                className="absolute right-2 bottom-2 text-xl"
                onClick={() => setCommentText(commentText + "😊")}
              >
                😀
              </button>
            </div>
            <button
              onClick={handleAddComment}
              className="px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
            >
              Enviar
            </button>
          </div>

          {/* Lista de comentarios */}
          <div className="mt-3 space-y-2">
            {comments.map((c) => (
              <div
                key={c.id}
                className="flex items-start gap-2 text-gray-800 dark:text-gray-200"
              >
                <img
                  src={`https://i.pravatar.cc/40?u=${c.user}`}
                  alt={c.user}
                  className="w-8 h-8 rounded-full"
                />
                <div className="bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded-lg">
                  <p className="text-sm font-semibold">{c.user}</p>
                  <p className="text-sm">{c.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
