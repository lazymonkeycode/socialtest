"use client";

import React,{useEffect,useState} from "react";
import { useSocket } from "../SocketContext";
import { useNotificationsStore } from "@/app/store/notificationStore";


export const MessagesEvents: React.FC<{}> = ({ }) => {
  
    const {socket} = useSocket()
    const {addNotification} = useNotificationsStore()

  useEffect(() => {
    
    
    if(!socket || !socket.current) return 

    socket.current.on("notification:new-user-messages", (data) => {
      console.log("tienes mensages sin leer de ",data)
    });

    socket.current.on("messages:new-user-messages", (data) => {
      console.log("user typing")
    });

    socket.current.on("messages:user-reacted-messages", (data) => {
      console.log("user typing")
    });

    socket.current.on("messages:user-edited-messages", (data) => {
      console.log("user typing")
    });

    
    socket.current.on("messages:user-deleted-messages", (data) => {
      console.log("user typing")
    });

     socket.current.on("messages:user-typing-message", (data) => {
      console.log("user typing")
    });

     socket.current.on("messages:user-read-message", (data) => {
      console.log("user read")
    });
    
  }, []);

  return (<></>);
};

