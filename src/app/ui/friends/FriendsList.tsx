"use client";

import { useState, useEffect, use } from "react";
import { useUser } from "@/app/context/UserContext";
import { useSocket } from "@/app/context/SocketContext";
import {
  getConnectedFriends,
  getDisconnectedFriends,
} from "@/app/actions/users";
import { useUserStore } from "@/app/store/userStore";
import ChatRoom from "@/app/ui/chat/ChatWindow";
import { getUserRooms } from "@/app/actions/users";
import { getChatRoom, createRoom } from "@/app/actions/rooms";
import { formatDistanceToNowStrict } from "date-fns";
import { useRoomStore } from "@/app/store/roomStore";
import RenderFriend from "./RenderFriends";
import { format } from "date-fns";
interface Friend {
  _id: string;
  username: string;
  avatar?: string;
  online: boolean;
  lastActive: Date;
  isConnected: boolean;
}

interface FriendsListProps {
  friends: Friend[];
  onSelectFriend: (friend: Friend) => void;
}

export default function FloatingChat() {
  const [showFriends, setShowFriends] = useState(false);
  const [openChats, setOpenChats] = useState<any[]>([]);
  const { getUserFriendRoom } = useUserStore();

  const { rooms, setRooms, addMessageToRoom, addRoom, getRoomByUser } =
    useRoomStore();

  const UserContext = useUser();
  const SocketContext = useSocket();

  useEffect(() => {
    async function fetchOnlineFriends() {
      if (
        !UserContext ||
        !UserContext.currentUser ||
        !("_id" in UserContext.currentUser)
      )
        return;
      const responseOnline = await getConnectedFriends(String(UserContext.currentUser._id));
     

      // console.log(responseOline, "online friends from action",);
      if (responseOnline && "data" in responseOnline) {
        console.log(responseOnline, "online friends from action");

        SocketContext?.setOnlineFriends((responseOnline?.data as any) || []);
      }

    
    }
    fetchOnlineFriends();
  }, [UserContext, openChats]);

   useEffect(() => {
    async function fetchOfflineFriends() {
      if (
        !UserContext ||
        !UserContext.currentUser ||
        !("_id" in UserContext.currentUser)
      )
        return;
    
      const responseOffline = await getDisconnectedFriends(
        String(UserContext.currentUser._id)
      );

      if (responseOffline && "data" in responseOffline) {
        console.log(responseOffline.data, "offline friends from action");
        const onlineFrnds = responseOffline.data as any;
        SocketContext?.setOfflineFriends(onlineFrnds?.friends || []);
      }
    }
    fetchOfflineFriends();
  }, [UserContext, openChats]);

  
  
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
    console.log(res, "dataaaaaaaaaaa");
    if (res.data) {
      room = res.data;
      addRoom({
        ...room,
        messages:room.messages.reverse()
      });
      setOpenChats([...openChats, { friend, room }]);
      return;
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
    addRoom({
      ...room,
      messages:room.messages.reverse()
    });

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

  /*   if ((
    !SocketContext.onlineFriends ||
    SocketContext.onlineFriends.length === 0) && 
    (
    !SocketContext.offlineFriends ||
    SocketContext.offlineFriends.length === 0)
  ) {
    return null;
  } */

  return (
    <>
      {/* Botón flotante e historial de amigos */}
      <div className="fixed bottom-4 left-4 flex flex-col items-start">
        {showFriends && (
          <div className="mb-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 animate-fadeIn">
            <div className="p-2 font-semibold border-b border-gray-200">
              Amigos
            </div>

            {SocketContext.offlineFriends.length === 0 ? (
              <></>
            ) : (
              <ul className="max-h-48 overflow-y-auto border-b border-gray-200">
                {SocketContext.offlineFriends.map((friend: any) => (
                  <RenderFriend
                  key={friend._id}
                    friend={friend}
                    disabled={false}
                    handleOpenChat={handleOpenChat}
                  ></RenderFriend>
                ))}
              </ul>
            )}

            {SocketContext.onlineFriends.length === 0 ? (
              <div className="text-center p-2 text-sm text-gray-500">
                Nadie está conectado
              </div>
            ) : (
              <ul className="max-h-48 overflow-y-auto border-b border-gray-200">
                {SocketContext.onlineFriends.map((friend: any) => (
                  <RenderFriend
                    key={friend._id}
                    friend={friend}
                    disabled={false}
                    handleOpenChat={handleOpenChat}
                  ></RenderFriend>
                ))}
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
          <ChatRoom
            key={chat.room._id}
            room={chat.room}
            handleCloseChat={handleCloseChat}
            friend={chat.friend}
          ></ChatRoom>
        ))}
      </div>
    </>
  );
}
