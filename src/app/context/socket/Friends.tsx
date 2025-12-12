"use client";

import React, { useEffect, useState } from "react";
import { useSocket } from "../SocketContext";
import { useNotificationsStore } from "@/app/store/notificationStore";
import { useFriendsStore } from "@/app/store/friendsStore";
import { useRoomStore } from "@/app/store/roomStore";



/**
 * compoentn
 */

export const FriendsEvents: React.FC<{}> = ({}) => {
  const { socket } = useSocket();
  const { addNotification } = useNotificationsStore();
  const { addMessageToRoom } = useRoomStore();
  const {addFriendRequest,addFriend,editFriendRequest,editFriend,removeFriend,removeFriendRequest} = useFriendsStore()


  /**
   * effetc
   */
  useEffect(() => {
    if (!socket || !socket.current) return;



    /// notifications
     
    socket.current.on("notification:new-friend-request", (data) => {
      addNotification(data);
    });

    socket.current.on("notification:friend-new-post-comment", (data) => {
      addNotification(data);
    });



    /**
     * messages
     */
    socket.current.on("messages:new-friend-message", (data) => {
        addMessageToRoom(data.roomId,data.message)
    });

    
    /**
     * friend requests
     */
    socket.current.on("new-friend-request", (data) => {
      addFriendRequest(data)
    });

    socket.current.on("delete-friend-request", (data) => {
      removeFriendRequest(data.friendRequestId)
    });

    socket.current.on("accepted-friend-request", (data) => {
      editFriendRequest(data._id,data)
    });



    /**
     * firend evetns
     */
socket.current.on("friend-connected", (data) => {
      addFriend(data)
    });

    socket.current.on("friend-disconnected", (data) => {
      editFriend(data._id,{
        ...data,
        isConnected:false
      })
    });

    socket.current.on("friend-unfriended", (data) => {
      removeFriend(data.friendId)
    });

    socket.current.on("asd", (data) => {
      removeFriend(data.friendId)
    });

  }, []);

  return <></>;
};
