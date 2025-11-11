"use client";
import React, { useState,useEffect, use } from "react";
import PostCard from "@/app/ui/post/PostCard"; // tu componente existente
import { create } from "domain";
import { getUserByFilter,getFriendRequests,sendFriendRequest } from "@/app/actions/users";
import { updateFriendRequestStatus } from "@/app/actions/friendRequests";
import { useUser } from "@/app/context/UserContext";
import { send } from "process";
import { useSocket } from "@/app/context/SocketContext";
export default function ProfilePage({ params }: { params: { username: string } }) {

  
  const SocketContext = useSocket();
  const [activeTab, setActiveTab] = useState("posts");
  const [isFriend, setIsFriend] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [friendRequestSent, setFriendRequestSent] = useState(false); // 👈 nueva
  const [incomingfriendRequests, setIncomingFriendRequests] = useState([  // 👈 ejemplo de solicitudes recibidas
    { id: 1, username: "maria_dev", name: "María Gómez", avatar: "https://i.pravatar.cc/150?img=25" },
    { id: 2, username: "techguy", name: "Carlos López", avatar: "https://i.pravatar.cc/150?img=10" },
  ]);
  const [outgoinfriendRequests, setOutgoinFriendRequests] = useState([  // 👈 ejemplo de solicitudes recibidas
    { id: 1, username: "maria_dev", name: "María Gómez", avatar: "https://i.pravatar.cc/150?img=25" },
    { id: 2, username: "techguy", name: "Carlos López", avatar: "https://i.pravatar.cc/150?img=10" },
  ]);
  const contextUser = useUser();
  const [userData, setUserData] = useState<any>(null);
  useEffect(() => {
    // Aquí podrías cargar el estado real desde tu 
    async function fetchData() {
      const data = await getUserByFilter({username:params.username});
      console.log(data,"User data");
      console.log(contextUser,"Context user");
      setUserData(data);
    }
    
    fetchData();
    // Por ejemplo, verificar si el usuario ya es amigo o si ya sigue al usuario
  }, []);

   useEffect(() => {
    // Aquí podrías cargar el estado real desde tu 
    async function fetchData() {
      const res = await getFriendRequests(contextUser?.currentUser?._id || "");
      console.log(res,"User firnedddd reuqestasdasda data");
      //console.log(contextUser,"Context user");
      setOutgoinFriendRequests(res?.data?.outgoing);
      setIncomingFriendRequests(res?.data?.incoming || []);
    }
    
    fetchData();
    // Por ejemplo, verificar si el usuario ya es amigo o si ya sigue al usuario
  }, []);

  const { username } = React.use(params ) 

  // Ejemplo de usuario simulado
  const user = {
    username: username,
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
      author: {
        _id: "user2",
        username: username,
      },
      createdAt: new Date(),

      content: "Hoy estuve trabajando en un nuevo proyecto con Next.js 🔥",
      image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&w=800&q=60",
      comments: [],
    },

  ];

  if (!userData) {
    return <div>Cargando perfil...</div>;
  }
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
        {userData._id !== contextUser?.currentUser?._id &&(
          <div className="flex gap-3 mt-4 md:mt-0">
          <button
            onClick={async () => {
              if (isFriend) {
                // Si ya son amigos, quizás podrías abrir un modal o eliminar amistad
                setIsFriend(false);
              } else if (friendRequestSent) {
                // Si ya hay solicitud enviada, no hacer nada o permitir cancelar
                console.log("Solicitud ya enviada");
              } else {
                // Enviar solicitud
                const res = await sendFriendRequest(contextUser?.currentUser?._id || "", userData._id);
                
                console.log(res,"Res de enviar solicitud de amistad");

                setFriendRequestSent(true);
                console.log("Solicitud de amistad enviada a", user.username);
                // Aquí podrías llamar a tu acción backend:
                // await sendFriendRequest(currentUserId, user._id)
              }
            }}
            className={`px-4 py-2 rounded-lg font-medium transition ${isFriend
                ? "bg-green-600 text-white"
                : friendRequestSent
                  ? "bg-yellow-500 text-white cursor-not-allowed"
                  : "bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600"
              }`}
          >
            {isFriend
              ? "✅ Amigos"
              : friendRequestSent
                ? "⏳ Solicitud enviada"
                : "➕ Añadir amigo"}
          </button>
          <button
            onClick={() => setIsFollowing((p) => !p)}
            className={`px-4 py-2 rounded-lg font-medium transition ${isFollowing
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
        )}
      </div>

      {/* Tabs */}
      <div className="mt-6 border-b border-gray-300 dark:border-gray-700 px-6 w-1/2 m-auto">
        <div className="flex gap-6">
          <button
            className={`pb-2 text-sm md:text-base font-medium ${activeTab === "posts"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            onClick={() => setActiveTab("posts")}
          >
            📰 Publicaciones
          </button>
          <button
            className={`pb-2 text-sm md:text-base font-medium ${activeTab === "activity"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            onClick={() => setActiveTab("activity")}
          >
            ⚡ Actividad
          </button>
         {
          contextUser?.currentUser?._id === userData._id && (
             <button
            className={`pb-2 text-sm md:text-base font-medium ${activeTab === "requests"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            onClick={() => setActiveTab("requests")}
          >
            👥 Solicitudes
          </button>)
         }
        </div>
      </div>

      {/* Contenido de pestañas */}
      <div className="px-6 mt- w-1/2 m-auto">
        {
        activeTab === "posts" ? (
          <div className="space-y-6">
            {posts.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        ) : activeTab === "activity" ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow text-gray-800 dark:text-gray-200">
            <h2 className="text-lg font-semibold mb-3">Actividad reciente</h2>
            <ul className="space-y-2 text-sm">
              <li>💬 Comentó en una publicación hace 2 horas</li>
              <li>❤️ Le gustó una publicación de @maria_dev</li>
              <li>👥 Siguió a @techguy</li>
            </ul>
          </div>
        )
          : (
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow text-gray-800 dark:text-gray-200">
            <h2 className="text-lg font-semibold mb-3">Solicitudes de amistad</h2>
            {incomingfriendRequests.length === 0 ? (
              <p className="text-sm text-gray-500">No tienes solicitudes pendientes.</p>
            ) : (
              <ul className="space-y-3">
                {incomingfriendRequests.map((req) => (
                  <li key={req?.from._id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img src={req.from.avatar} alt={req.from.username} className="w-10 h-10 rounded-full" />
                      <div>
                        <p className="font-medium">{req.from.username}</p>
                        <p className="text-sm text-gray-500">@{req.username}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={async() => {
                          setIsFriend(true);

                            const res = await updateFriendRequestStatus(req?._id,"accepted");
                            console.log("Accepted friend request",res);

                            SocketContext.socket.current?.emit("accept-friend-request",{
                              to:req?.from._id,
                              from:contextUser?.currentUser?._id
                            })

                          /* setFriendRequests((prev) =>
                            prev.filter((r) => r.id !== req.id)
                          ); */
                        }}
                        className="px-3 py-1 bg-green-500 text-white rounded-md hover:bg-green-600 transition"
                      >
                        Aceptar
                      </button>
                      <button
                        onClick={async () =>{

                            await updateFriendRequestStatus(req?.id,"accepted");

                         /*  setFriendRequests((prev) =>
                            prev.filter((r) => r.id !== req.id)
                          ) */
                        }
                        }
                        className="px-3 py-1 bg-red-500 text-white rounded-md hover:bg-red-600 transition"
                      >
                        Rechazar
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

            )}

          </div>
          )
        }
      </div>
    </div>
  );    
}
