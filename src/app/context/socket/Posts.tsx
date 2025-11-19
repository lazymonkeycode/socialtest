"use client";

import React,{useEffect,useState} from "react";
import { useSocket } from "../SocketContext";
import { useNotificationsStore } from "@/app/store/notificationStore";


export const PostEvents: React.FC<{}> = ({ }) => {
  
    const {socket} = useSocket()
    const {addNotification} = useNotificationsStore()

  useEffect(() => {
    
    
    if(!socket || !socket.current) return 


       socket.current.on("notification:liked-post", (data) => {
      console.log(data, "alguien le gusto tu post");

      addNotification(data);
      //setOnlineFriends([data,...onlineFriends])
    });

     socket.current.on("notification:new-post-comment", (data) => {
      
      addNotification(data.notification);

     // addComment(data.postId, data.comment);
    });



       socket.current.on("notification:new-post", (data) => {
      console.log(data, "nuevooo post agregado pro tu amigoooo");

      addNotification(data.notification);

      //addPost(data.post);
    });

          
    socket.current.on("new-post", (data) => {
      console.log(data, "nuevooo post agregado pro tu amigoooo");

      addNotification(data.notification);

      //addPost(data.post);
    });
    
           
    socket.current.on("delete-post", (data) => {
      console.log(data, "nuevooo post agregado pro tu amigoooo");

      addNotification(data.notification);

      //addPost(data.post);
    });
           
    
    socket.current.on("edit-post", (data) => {
      console.log(data, "nuevooo post agregado pro tu amigoooo");

      addNotification(data.notification);

      //addPost(data.post);
    });



  }, []);

  return (<></>);
};

