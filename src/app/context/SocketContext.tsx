"use client";
import React, {
  createContext,
  useState,
  useRef,
  useContext,
  ReactNode,
  useEffect,
} from "react";
import { useUser } from "./UserContext";
import io, { Socket } from "socket.io-client";

import socketService from "../service/socket";
import { usePostsStore } from "../store/postStore";
import { SocketContextType } from "../types/socket";
import { User } from "../types/users";
import { useNotificationsStore } from "../store/notificationStore";
import { addCommentToPost } from "../actions/posts";
import { useUserStore } from "../store/userStore";
import { useFriendsStore } from "../store/friendsStore";
import { NotificationEvents } from "./socket/Notifications";
import { MessagesEvents } from "./socket/Message";
import { PostEvents } from "./socket/Posts";
import { FriendsEvents } from "./socket/Friends";

import toast from "react-hot-toast";

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketContextProvider: React.FC<{
  children: ReactNode;
  user: any;
  token: string | null;
}> = ({ children, user, token }) => {
  /**
   * estados
   */
  const [onlineUsers, setOnlineUsers] = useState<User[]>([]);
  const [online, setOnline] = useState<boolean>(false);
  const socket = useRef<Socket | null>(null);
  const { addNotification, setNotifications, notifications } = useNotificationsStore();
  const { addPost, addComment } = usePostsStore();
  const { friends, addFriend, removeFriend } = useFriendsStore();
  const { setUser, setToken, currentUser } = useUserStore();

  /**
   * logica component
   */
 
  
 /*  
  setToken(token ?? ""); */

  useEffect(() => {
    
    //console.log(user,token)
    if (!user || !token) return;

    setUser(user);
    setToken(token);

    socketService.onConnectionError = () => {
      setOnline(false);
      
      
      toast.error("Error al intentar conectarse al servidor!:fuera de servicio");
    };

    socketService.onDisconnection = () => {
      setOnline(false);
      
      toast.error("No tienes conexion con el servidor");
    };
    socketService.onConnectionSuccess = () => {
      setOnline(true);
      //console.log("asdkjahsdkjjashdkjasdasd");
    };

    socketService.connect(token);

    socket.current = socketService.getSocket();

     socketService.on("user-connected", (data) => {
        console.log(data, "datos del socket connecado");

        //setOnlineUsers([data, ...onlineUsers]);
      }); 


    socketService.on("friend-connected", (data) => {
      addFriend(data);
    });

    socketService.on("friend-disconnected", (data) => {
      removeFriend(data._id);
    });


   
  }, []);

  return (
    <SocketContext.Provider
      value={{
        onlineUsers,
        socket,
        online,
      }}
    >
      <FriendsEvents></FriendsEvents>
      <NotificationEvents></NotificationEvents>
      <MessagesEvents></MessagesEvents>
      <PostEvents></PostEvents>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error(
      "useSocket must be used within a SocketProvider"
    );
  }
  return context;
};
