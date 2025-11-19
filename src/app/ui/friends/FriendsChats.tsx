import React, { useState, useEffect } from "react";
import ChatRoom from "../chat/ChatWindow";
import { useRoomStore } from "@/app/store/roomStore";
import { createRoom } from "@/app/actions/rooms";
import { useUserStore } from "@/app/store/userStore";
/**
 * compoent
 */
export default function FriendsChats({openChats,handleCloseChat}:{openChats:any,handleCloseChat:React.Dispatch<React.SetStateAction<void>>}) {
  //States
/* 
  const { rooms, setRooms, addMessageToRoom, addRoom, getRoomByUser } =
    useRoomStore();

  const UserContext = useUserStore(); */
  /**!SECTION
   * functions
   */


  return (
    <div className="fixed bottom-0 left-70 flex gap-3 ">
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
  );
}
