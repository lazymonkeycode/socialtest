"use client";
import React, { useEffect, useState } from "react";
import RenderFriend from "./RenderFriends";
import { useUserStore } from "@/app/store/userStore";
import { useFriendsStore } from "@/app/store/friendsStore";
import { getConnectedFriends } from "@/app/actions/users";
import { User } from "@/app/types/users";

interface OnlineFriends {
  setOnlineCount: React.Dispatch<React.SetStateAction<number>>;
  handleCloseChat: React.Dispatch<React.SetStateAction<void>>;
  handleOpenChat: React.Dispatch<React.SetStateAction<void>>;
  onlineFriends: any[];
}

/**
 * compoennts
 */
export default function OnlineFriends({
  setOnlineCount,
  handleCloseChat,
  handleOpenChat,
  onlineFriends,
}: OnlineFriends) {
  const { setFriends, friends, getOfflineFriends, getOnlineFriends } =
    useFriendsStore();

  const UserContext = useUserStore();

  return (
    <>
     
        <ul className="max-h-48 overflow-y-auto border-b border-gray-200">
          {onlineFriends.map((friend: any) => (
            <RenderFriend
              key={friend._id}
              friend={friend}
              disabled={false}
              handleOpenChat={handleOpenChat}
            ></RenderFriend>
          ))}
        </ul>
    </>
  );
}
