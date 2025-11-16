"use client";

import { useState, useEffect, use } from "react";
import { useUser } from "../context/UserContext";
import { useSocket } from "../context/SocketContext";
import { getConnectedFriends, getDisconnectedFriends } from "../actions/users";
import { useUserStore } from "../store/userStore";
import ChatInput from "./chat/ChatWindow";
import { getUserRooms } from "../actions/users";
import { getChatRoom, createRoom } from "../actions/rooms";
import { formatDistanceToNowStrict } from "date-fns";
import { useRoomStore } from "../store/roomStore";
const mockFriends = [
  { id: 1, name: "Ana", online: true },
  { id: 2, name: "Carlos", online: true },
  { id: 3, name: "Marta", online: true },
  { id: 4, name: "Luis", online: false },
];

interface Friend {
  _id: string;
  username: string;
  avatar?: string;
  online: boolean;
  lastActive: Date;
  isConnected:boolean
}

interface FriendsListProps {
  friends: Friend[];
  onSelectFriend: (friend: Friend) => void;
}

export default function FloatingChat() {
  const [showFriends, setShowFriends] = useState(false);
  const [openChats, setOpenChats] = useState<any[]>([]);
  const {  getUserFriendRoom } =
    useUserStore();

     const { rooms, setRooms, addMessageToRoom, addRoom,getRoomByUser }= useRoomStore();
 // const onlineFriends = mockFriends.filter((f) => f.online);

  const UserContext = useUser();
  const SocketContext = useSocket();

  useEffect(() => {
    /*  async function fetchUserRooms(){
        if(!UserContext || !UserContext.currentUser || !('_id' in UserContext.currentUser)) return;
        const response = await getUserRooms(String(UserContext.currentUser._id));
        console.log(response,"rooms from action")
        if(response && 'data' in response){
            console.log(response.data,"online friends from action")
            //const onlineFrnds = response.data as any[];
            //SocketContext?.setOnlineFriends(onlineFrnds?.friends|| []);
        
            setRooms(response.data)
          }
    } */

    async function fetchOnlineFriends() {
      if (
        !UserContext ||
        !UserContext.currentUser ||
        !("_id" in UserContext.currentUser)
      )
        return;
      const responseOline = await getConnectedFriends(
        String(UserContext.currentUser._id)
      );
      const responseOffline = await getDisconnectedFriends(String(UserContext.currentUser._id))
      
     // console.log(responseOline, "online friends from action",);
      if (responseOline && "data" in responseOline) {
        console.log(responseOline, "online friends from action",);
        
        SocketContext?.setOnlineFriends(responseOline?.data as any || []);
      }

      if (responseOffline && "data" in responseOffline) {
        console.log(responseOffline.data, "online friends from action",);
        const onlineFrnds = responseOffline.data as any;
        SocketContext?.setOnlineFriends(onlineFrnds?.friends || []);
      }
    }
    fetchOnlineFriends();
  }, [UserContext, openChats]);

  /**
   *
   * @param friend
   * @description open the chat window and fetch the room from the server with messages
   * @returns
   */

  const fetchRoomMessages = async (
    roomId: string,
    friendId: string,
    userId: string
  ) => {};

  const handleOpenChat = async (friend: any) => {
    
    if (!UserContext || !UserContext.currentUser) return;

    //solamente si no esta abierta la ventana del usuario osea si en openchats no se encuentra friend._id
    if (openChats.find((c) => c.friend._id === friend._id)) return;

    //TODO:obtener  state store  con llos mensajes si no existe hay q traerla del servidor

    let room = getRoomByUser(friend._id);

    if (room) {
      setOpenChats([...openChats, { friend, room }]);
      return;
    }

    /**!SECTION
     * TODO:si no hay datos en el servidor quiere decir que no existe en la base de datos entonces hay q crearla
     */

    const res = await getChatRoom("", {
      userId: UserContext?.currentUser._id,
      friendId: friend._id,
    });
    console.log(res,"dataaaaaaaaaaa")
    if(res.data){
       room = res.data;
        addRoom(room);
       setOpenChats([...openChats, { friend, room }]);
       return 
    }
    
    /**!SECTIONa
     * si no existe en la base de datos creamos la sala para cada usuario
     */
    
      room = await createRoom({
        name: "private room ",
        type: "private",
        isPrivate: true,
        description: `${UserContext.currentUser.username} and ${friend.username} chat room`,
        owner: String(UserContext.currentUser._id),
        users: [UserContext.currentUser._id, friend._id],
      });

      
     // console.log(room, "roomm created");
     addRoom(room);
    
    setOpenChats([...openChats, { friend, room }]);

    setShowFriends(false);
  };

  const handleCloseChat = (id: any) => {
    console.log(id);
    setOpenChats(openChats.filter((c: any) => c.friend._id !== id));
  };

  if (!UserContext || !UserContext.currentUser) return null;

  if (SocketContext === undefined) {
    return null;
  }

  if ((
    !SocketContext.onlineFriends ||
    SocketContext.onlineFriends.length === 0) && 
    (
    !SocketContext.offlineFriends ||
    SocketContext.offlineFriends.length === 0)
  ) {
    return null;
  }

  const renderFriend = (friend: Friend, disabled = false) => {
    const timeAgo = friend.isConnected
      ? "En línea"
      : `Última vez hace ${formatDistanceToNowStrict(new Date())}`;

    const initials = friend.username
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();

    return (
      <li
        key={friend._id}
        onClick={() => /* !disabled && onSelectFriend(friend) */ {
          handleOpenChat(friend);
        }}
        className={`cursor-pointer hover:bg-blue-50 flex items-center gap-3 px-3 py-2 transition rounded ${
          friend.isConnected? "opacity-50 cursor-not-allowed" : ""
        }`}
      >
        <div className="relative">
          {friend.avatar ? (
            <img
              src={friend.avatar}
              alt={`${friend.username} avatar`}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-blue-300 flex items-center justify-center text-white font-semibold">
              {initials}
            </div>
          )}
          {friend.isConnected && (
            <span className="absolute bottom-0 right-0 block w-3 h-3 rounded-full ring-2 ring-white bg-green-400 animate-pulse"></span>
          )}
        </div>
        <div className="flex flex-col leading-tight overflow-hidden">
          <span
            className={`font-medium truncate ${
              friend.isConnected? "text-gray-400" : "text-gray-900"
            }`}
          >
            {friend.username}
          </span>
          <span
            className={`text-xs ${
              disabled ? "text-gray-400" : "text-gray-500"
            }`}
          >
            {timeAgo}
          </span>
        </div>
      </li>
    );
  };

  return (
    <>
      {/* Botón flotante e historial de amigos */}
      <div className="fixed bottom-4 left-4 flex flex-col items-start">
        {showFriends && (
          <div className="mb-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 animate-fadeIn">
            <div className="p-2 font-semibold border-b border-gray-200">
              Amigos 
            </div>

            {SocketContext.offlineFriends.length === 0 ? (<></>
            ) : (
              <ul className="max-h-48 overflow-y-auto border-b border-gray-200">
                {SocketContext.offlineFriends.map((friend: any) =>
                  renderFriend(friend, false)
                )}
              </ul>
            )}
            
            {SocketContext.onlineFriends.length === 0 ? (
              <div className="text-center p-2 text-sm text-gray-500">
                Nadie está conectado
              </div>
            ) : (
              <ul className="max-h-48 overflow-y-auto border-b border-gray-200">
                {SocketContext.onlineFriends.map((friend: any) =>
                  renderFriend(friend, false)
                )}
              </ul>
            )}

            <div className="p-2 font-semibold border-b border-gray-200">
             {/*  Amigos conectados */}
            </div>
            
          </div>
        )}

        <button
          onClick={() => setShowFriends(!showFriends)}
          className="bg-blue-600 text-white px-4 py-2 rounded-full shadow-lg hover:bg-blue-700"
        >
          💬 {SocketContext.onlineFriends.length} conectados
        </button>
      </div>

      {/* Contenedor de chats abiertos (de izquierda a derecha) */}
      <div className="fixed bottom-0 left-50 flex gap-3">
        {openChats.map((chat: any) => (
          /*  <ChatWindow
            key={chat.id}
            friend={chat}
            onClose={() => handleCloseChat(chat.id)}
          /> */
          <ChatInput
            key={chat.room._id}
            room={chat.room}
            handleCloseChat={handleCloseChat}
            friend={chat.friend}
          ></ChatInput>
        ))}
      </div>
    </>
  );
}
