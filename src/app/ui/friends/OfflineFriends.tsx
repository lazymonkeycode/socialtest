"use client";
import React, { useEffect, useState } from "react";
import RenderFriend from "./RenderFriends";
import { useUserStore } from "@/app/store/userStore";
import { useFriendsStore } from "@/app/store/friendsStore";
import { getConnectedFriends } from "@/app/actions/users";
import { getDisconnectedFriends } from "@/app/actions/users";



/**
 * component
 */
export default function OfflineFriends({handleCloseChat,handleOpenChat,offlineFriends,setOfflineFriends}:
    {handleCloseChat:React.Dispatch<React.SetStateAction<void>>,
    handleOpenChat:React.Dispatch<React.SetStateAction<void>>
      offlineFriends:any[],
      setOfflineFriends:React.Dispatch<React.SetStateAction<any[]>>
  }) {

    
    const { setFriends, friends, getOfflineFriends, getOnlineFriends } =
    useFriendsStore();
    
    //nst [_offlineFriends, setOfflineFriends2] = useState<any[]>(getOfflineFriends());
    
   // console.log(friends)

  const UserContext = useUserStore();

  useEffect(()=>{

   //etOfflineFriends2(getOfflineFriends())
    //console.log(offlineFriends)
  },[offlineFriends])
  
  return (
    <>
     
        <ul className="max-h-48 overflow-y-auto border-b border-gray-200">
          {offlineFriends.map((friend: any) => (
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
