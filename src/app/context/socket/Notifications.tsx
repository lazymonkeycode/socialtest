"use client";

import React,{useEffect,useState} from "react";
import { useSocket } from "../SocketContext";
import { useNotificationsStore } from "@/app/store/notificationStore";


export const NotificationEvents: React.FC<{}> = ({ }) => {
  
    const {socket} = useSocket()
    const {addNotification} = useNotificationsStore()

  useEffect(() => {
    
    
    if(!socket || !socket.current) return 

 


    socket.current.on("liked-comment-notification", (data) => {
      console.log(data, "alguien le gusto tu commentario");

      addNotification(data);
      //setOnlineFriends([data,...onlineFriends])
    });



   
 

    socket.current.on("follow-notification", (data) => {
      console.log(data, "someone is follow you");

      addNotification(data);
    });

    socket.current.on("new-friend-request-notification", (data) => {
      console.log(data, "someone is follow you");

      addNotification(data);
    });



    
  }, []);

  return (<></>);
};

