"use client";

import { useState,useEffect, use } from "react";
import { useUser } from "../context/UserContext";
import { useSocket } from "../context/SocketContext";
import { getConnectedFriends } from "../actions/users";
import { useUserStore } from "../store/userStore";

const mockFriends = [
  { id: 1, name: "Ana", online: true },
  { id: 2, name: "Carlos", online: true },
  { id: 3, name: "Marta", online: true },
  { id: 4, name: "Luis", online: false },
];

export default function FloatingChat() {
  const [showFriends, setShowFriends] = useState(false);
  const [openChats, setOpenChats] = useState([]);
  const {rooms,setRooms,addMessageToRoom,addRoom } = useUserStore();

  const onlineFriends = mockFriends.filter((f) => f.online);

  const UserContext = useUser();
    const SocketContext = useSocket();

  useEffect(()=>{

    async function fetchOnlineFriends(){
        if(!UserContext || !UserContext.currentUser || !('_id' in UserContext.currentUser)) return;
        const response = await getConnectedFriends(String(UserContext.currentUser._id));
        console.log(response,"online friends from action")
        if(response && 'data' in response){
            console.log(response.data,"online friends from action")
            const onlineFrnds = response.data as any[];
            SocketContext?.setOnlineFriends(onlineFrnds?.friends|| []);
        }
    }
    fetchOnlineFriends();
    
    
    },[UserContext])

  const handleOpenChat = (friend) => {
    if (!openChats.find((c) => c.id === friend.id)) {
      setOpenChats([...openChats, friend]);
    }
    setShowFriends(false);
  };

  const handleCloseChat = (id:any) => {
    setOpenChats(openChats.filter((c) => c.id !== id));
  };

  if(!UserContext || !UserContext.currentUser) return null;

  if(SocketContext===undefined){
    return null;
  }

  
  if(!SocketContext.onlineFriends || SocketContext.onlineFriends.length===0){
    return null;
  }

  return (
    <>
      {/* Botón flotante e historial de amigos */}
      <div className="fixed bottom-4 left-4 flex flex-col items-start">
        {showFriends && (
          <div className="mb-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 animate-fadeIn">
            <div className="p-2 font-semibold border-b border-gray-200">
              Amigos conectados
            </div>
            {SocketContext.onlineFriends.length === 0 ? (
              <div className="p-2 text-sm text-gray-500">Nadie está conectado</div>
            ):(
                <ul className="max-h-60 overflow-y-auto">
              {SocketContext.onlineFriends.map((friend) => (
                <li
                  key={friend._id}
                  onClick={() => handleOpenChat(friend)}
                  className="p-2 hover:bg-gray-100 cursor-pointer flex items-center"
                >
                  <span className="h-2 w-2 bg-green-500 rounded-full mr-2"></span>
                  {friend.username}
                </li>
              ))}
            </ul>
            )}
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
        {openChats.map((chat) => (
          <ChatWindow
            key={chat.id}
            friend={chat}
            onClose={() => handleCloseChat(chat.id)}
          />
        ))}
      </div>
    </>
  );
}

function ChatWindow({ friend, onClose }) {
  const [messages, setMessages] = useState([
    { from: friend.name, text: "¡Hola!" },
  ]);
  const [input, setInput] = useState("");

  const handleSend = () => {
    if (!input.trim()) return;
    setMessages([...messages, { from: "Tú", text: input }]);
    setInput("");
  };

  return (
    <div className="bg-white w-64 rounded-t-lg shadow-lg border border-gray-300 flex flex-col animate-fadeIn">
      <div className="bg-blue-600 text-white p-2 rounded-t-lg flex justify-between items-center">
        <span>{friend.name}</span>
        <button onClick={onClose} className="hover:text-gray-200">
          ✕
        </button>
      </div>
      <div className="flex-1 p-2 overflow-y-auto max-h-60 text-sm">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`mb-1 ${
              m.from === "Tú" ? "text-right text-blue-600" : "text-gray-700"
            }`}
          >
            <span className="font-semibold">{m.from}: </span>
            {m.text}
          </div>
        ))}
      </div>
      <div className="p-2 border-t border-gray-200 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Escribe..."
          className="flex-1 border rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
        />
        <button
          onClick={handleSend}
          className="bg-blue-500 text-white px-2 rounded hover:bg-blue-600 text-sm"
        >
          ➤
        </button>
      </div>
    </div>
  );
}
