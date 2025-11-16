"use client";
import { useState, useRef, useEffect } from "react";
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { useUser } from "@/app/context/UserContext";
import { useSocket } from "@/app/context/SocketContext";
import { likePost as likePostAction,deletePost as deletePostAction,addCommentToPost } from "@/app/actions/posts";
import { followUser } from "@/app/actions/users";
import { usePostsStore } from "@/app/store/postStore";
import CommentsList from "./PostCommentList";

export default function PostCard({ post }: { post: any }) {

  const {deletePost,likePost,editPost,posts} = usePostsStore()
  const [showPopup, setShowPopup] = useState(false);
  const [animateLike, setAnimateLike] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [showOptions, setShowOptions] = useState(false); // 🆕 Nuevo: popup de opciones en esquina

  const popupRef = useRef<HTMLDivElement | null>(null);
  const optionsRef = useRef<HTMLDivElement | null>(null); // 🆕 ref para popup de opciones
  const userContext = useUser();
  const socketContext = useSocket();

  const [isFollowing, setIsFollowing] = useState(
    userContext?.followers.includes(post.author._id) || false
  );

  const likedUsersSet = new Set(post.likedUsers || []);
  const isUserLiked = userContext?.currentUser
    ? likedUsersSet.has(userContext.currentUser._id)
    : false;
  const [liked, setLiked] = useState(isUserLiked);

  // Cerrar popups al hacer clic fuera
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        popupRef.current &&
        !popupRef.current.contains(event.target as Node)
      ) {
        setShowPopup(false);
      }
      if (
        optionsRef.current &&
        !optionsRef.current.contains(event.target as Node)
      ) {
        setShowOptions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [posts]);

  // Manejar "Me gusta"
  const handleLike = async () => {

    if (!userContext?.currentUser?._id) return;

    const response = await likePostAction(String(post._id), String(userContext.currentUser._id), !liked);

    console.log(post.author,userContext.currentUser._id)
    if (!liked && post.author._id != userContext.currentUser._id.toString()) {
 
      socketContext.socket.current?.emit("like-post", {
        userId: String(userContext.currentUser._id),
        username: userContext?.currentUser.username,
        postId: String(post._id),
        liked: !liked,
      });
    } 

    likePost(post._id,!liked,)
    editPost(post._id,response.data)
    setLiked((prev) => !prev);

    setAnimateLike(true);
    setTimeout(() => setAnimateLike(false), 300);
  };

  
  const postDate = formatDistanceToNow(new Date(post.createdAt), {
    addSuffix: true,
    locale: es,
  });

  // 🧩 Funciones de acciones del popup
  const handleEditPost = () => {
    alert(`Editar post: ${post._id}`);
    setShowOptions(false);
  };

  const handleDeletePost = async () => {
    const confirmDelete = confirm("¿Seguro que quieres eliminar este post?");
    if (confirmDelete) {
      alert(`Post eliminado (id: ${post._id})`);
      // Aquí podrías llamar a una acción deletePost(post._id)
      const res = await deletePostAction(post._id)
      if(res) {

        deletePost(post._id)
      }
      
    }
    setShowOptions(false);
  };

  return (
    <div className="relative bg-white dark:bg-gray-900 rounded-lg shadow p-4 mb-6 border border-gray-200 dark:border-gray-800">

      {/* Header */}
      <div className="flex items-center mb-3 relative">
        <img
          src={post.author.avatar}
          alt={post.author.username}
          className="w-10 h-10 rounded-full mr-3 cursor-pointer hover:opacity-80 transition"
          onClick={() => setShowPopup((prev) => !prev)}
        />
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white">{post.author.username}</h3>
          <p className="text-sm text-gray-500">{postDate}</p>
        </div>

        {/* 🆕 Botón de opciones en la esquina derecha */}
        {userContext?.currentUser && userContext?.currentUser._id === post.author._id && (
          <div className="ml-auto relative">
            <button
              onClick={() => setShowOptions((prev) => !prev)}
              className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition"
            >
              ⋮
            </button>

            {showOptions && (
              <div
                ref={optionsRef}
                className="absolute right-0 top-8 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg w-40 z-50"
              >
                <ul className="text-sm text-gray-700 dark:text-gray-200">
                  <li>
                    <button
                      onClick={handleEditPost}
                      className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                    >
                      ✏️ Editar post
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={handleDeletePost}
                      className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition"
                    >
                      🗑️ Eliminar post
                    </button>
                  </li>
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Popup de autor */}
        {showPopup && (
          <div
            ref={popupRef}
            className="absolute top-12 left-0 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 w-48"
          >
            <ul className="text-sm text-gray-700 dark:text-gray-200">
              <li>
                <button
                  onClick={() => (window.location.href = "/user/" + post.author.username)}
                  className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                >
                  👤 Ver perfil
                </button>
              </li>
              {userContext?.currentUser &&
                userContext?.currentUser._id !== post.author._id && (
                  <li>
                    <button
                      onClick={async () => {
                        if (!userContext?.currentUser?._id) return;
                        await followUser(
                          String(userContext.currentUser._id),
                          String(post.author._id)
                        );
                        setIsFollowing(!isFollowing);
                        socketContext.socket.current?.emit("follow-user", {
                          followerId: String(userContext.currentUser._id),
                          followerName: userContext.currentUser.username,
                          followeeId: String(post.author._id),
                          followeeName: post.author.username,
                          follow: !isFollowing,
                        });
                      }}
                      className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                    >
                      {isFollowing ? "❌ Dejar de seguir" : "➕ Seguir"}
                    </button>
                  </li>
                )}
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
        {post.likes} likes

        <button
          onClick={() => setShowComments((prev) => !prev)}
          className="hover:text-blue-500 transition"
        >
          💬 Comentarios ({post.totalComments})
        </button>

        <button className="hover:text-blue-500 transition">↗️ Compartir</button>
      </div>

      {/* Sección de comentarios */}
      <CommentsList c={post.comments}  post={post} showComments={showComments}></CommentsList>
    </div>
  );
}




const PostActions = ({handleLike,liked,setShowComments,totalComments,likes,animateLike})=>{


  return ( <div className="flex justify-between text-gray-500 mt-4 text-sm">
        <button
          onClick={handleLike}
          className={`flex items-center gap-1 transition transform ${
            animateLike ? "scale-125" : "scale-100"
          } ${liked ? "text-red-500" : "hover:text-blue-500"}`}
        >
          {liked ? "❤️" : "👍"} {liked ? "Te gusta" : "Me gusta"}
        </button>
        {likes} likes

        <button
          onClick={() => setShowComments((prev:any) => !prev)}
          className="hover:text-blue-500 transition"
        >
          💬 Comentarios ({totalComments})
        </button>

        <button className="hover:text-blue-500 transition">↗️ Compartir</button>
      </div>
)
}