"use client";

import { useState, useEffect } from "react";
import { useUser } from "@/app/context/UserContext";
import { useSocket } from "@/app/context/SocketContext";
import { useUserStore } from "@/app/store/userStore";
import { getChatRoom, createRoom } from "@/app/actions/rooms";
import { useRoomStore } from "@/app/store/roomStore";
import OnlineFriends from "./OnlineFriends";
import OfflineFriends from "./OfflineFriends";
import FriendsChats from "./FriendsChats";
import { getDisconnectedFriends } from "@/app/actions/users";
import { getConnectedFriends } from "@/app/actions/users";
import { useFriendsStore } from "@/app/store/friendsStore";
import { User } from "@/app/types/users";
import { User as UserIcon } from "lucide-react";

/**
 * interfaces
 */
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

/**
 * component!!!!!!!!!
 */
export default function FloatingChat() {
  /**
   * states
   */
  const [offlineFriends, setOfflineFriends] = useState<any[]>([]);
  const [openChats, setOpenChats] = useState<any[]>([]);
  const [showFriends, setShowFriends] = useState(false);
  const [onlineCount, setOnlineCount] = useState<number>(0);
  const { rooms, setRooms, addMessageToRoom, addRoom, getRoomByUser } =
    useRoomStore();
  const UserContext = useUserStore();
  const SocketContext = useSocket();
  const { setFriends, friends, getOfflineFriends, getOnlineFriends } =
    useFriendsStore();
  const [onlineFriends, setOnlineFriends] = useState<User[]>([]);

  // console.log("asdalsjdhasjkd")
  /**
   * funcitonos
   */

  useEffect(() => {
    async function fetchOfflineFriends() {
      if (!UserContext || !UserContext.currentUser) return;

   

      const responseOffline = await getDisconnectedFriends(
        String(UserContext.currentUser._id)
      );

      if (responseOffline && "data" in responseOffline) {
       

        setFriends([...friends, ...responseOffline.data]);
        setOfflineFriends(responseOffline.data);
        //SocketContext?.setOfflineFriends(onlineFrnds?.friends || []);
      }
    }
    
    fetchOfflineFriends();
   
  }, [UserContext]);

  useEffect(() => {
    async function fetchOnlineFriends() {
      if (
        !UserContext ||
        !UserContext.currentUser ||
        !("_id" in UserContext.currentUser)
      )
        return;
      const responseOnline = await getConnectedFriends(
        String(UserContext.currentUser._id)
      );
      // console.log(responseOline, "online friends from action",);
      if (responseOnline && "data" in responseOnline) {
        

        setFriends([...friends, ...responseOnline.data]);
        setOnlineFriends(responseOnline.data);
        //SocketContext?.setOnlineFriends((responseOnline?.data as any) || []);
      }
    }
    fetchOnlineFriends();
  }, [UserContext]);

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
   
    if (res.data) {
      room = res.data;
      addRoom({
        ...room,
        messages: room.messages.reverse(),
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
      messages: room.messages.reverse(),
    });

    setOpenChats([...openChats, { friend, room }]);

    setShowFriends(false);
  };

  const handleCloseChat = (id: any) => {
    console.log(id);
    setOpenChats(openChats.filter((c: any) => c.friend._id !== id));
  };

  // if (!UserContext || !UserContext.currentUser) return null;

  //coompoentn
  return (
    <>
      {/* Botón flotante e historial de amigos */}
      <div className="fixed bottom-4 left-4 flex flex-col items-start">
        {showFriends && (
          <div className="mb-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 animate-fadeIn">
            <div className="p-2 font-semibold border-b border-gray-200">
              Amigos
            </div>

            {offlineFriends.length === 0 ? (
              <></>
            ) : (
              <OfflineFriends
                offlineFriends={offlineFriends}
                setOfflineFriends={setOfflineFriends}
                handleOpenChat={handleOpenChat}
                handleCloseChat={handleCloseChat}
              ></OfflineFriends>
            )}

            {onlineFriends.length === 0 ? (
        <div className="text-center p-2 text-sm text-gray-500">
          <span className="flex justify-center p-1 rounded-full border-amber-200 bg-gray"><UserIcon></UserIcon></span>
          Nadie está conectado
        </div>
      ): (
              <OnlineFriends
                onlineFriends={onlineFriends}
                setOnlineCount={setOnlineCount}
                handleOpenChat={handleOpenChat}
                handleCloseChat={handleCloseChat}
              ></OnlineFriends>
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
          💬 {onlineFriends.length} conectados
        </button>
      </div>

      {/* Contenedor de chats abiertos (de izquierda a derecha) */}
      <FriendsChats
        openChats={openChats}
        handleCloseChat={handleCloseChat}
      ></FriendsChats>
    </>
  );
}
