"use client";

import React, {
  createContext,
  useState,
  useRef,
  useContext,
  ReactNode,
  useEffect,
  useMemo,
} from "react";

import { usePostsStore } from "../store/postStore";
import { useNotificationsStore } from "../store/notificationStore";
import { useUserStore } from "../store/userStore";
import { useFriendsStore } from "../store/friendsStore";

import socketService from "../service/socket";
import toast from "react-hot-toast";

import { FriendsEvents } from "./socket/Friends";
import { NotificationEvents } from "./socket/Notifications";
import { MessagesEvents } from "./socket/Message";
import { PostEvents } from "./socket/Posts";

import { Socket } from "socket.io-client";
import { User } from "../types/users";

import { SocketContextType } from "../types/socket";

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketContextProvider: React.FC<{
  children: ReactNode;
  user: any;
  token: string | null;
}> = ({ children, user, token }) => {
  const [onlineUsers, setOnlineUsers] = useState<User[]>([]);
  const [online, setOnline] = useState<boolean>(false);

  const socket = useRef<Socket | null>(null);

  const { addFriend, removeFriend } = useFriendsStore();
  const { setUser, setToken } = useUserStore();

  /**
   * Conexión inicial del socket (solo una vez)
   */
  useEffect(() => {
    if (!user || !token) return;

    setUser(user);
    setToken(token);

    socketService.onConnectionError = () => {
      setOnline(false);
      toast.error("Error al conectarse al servidor");
    };

    socketService.onDisconnection = () => {
      setOnline(false);
      toast.error("Desconectado del servidor");
    };

    socketService.onConnectionSuccess = () => {
      setOnline(true);
    };

    socketService.connect(token);
    socket.current = socketService.getSocket();

    // Handlers
    const handleFriendConnected = (data: User) => {
      addFriend(data);
    };

    const handleFriendDisconnected = (data: { _id: string }) => {
      removeFriend(data._id);
    };

    // Attach listeners
    
    // Cleanup
    return () => {
      
    };
  }, []);

  /**
   * Memorizar el value del provider (evita re-renders innecesarios)
   */
  const value = useMemo(
    () => ({
      onlineUsers,
      socket,
      online,
    }),
    [onlineUsers, online]
  );

  return (
    <SocketContext.Provider value={value}>
      {/* Estos componentes ya usan socket internamente, pero NO causan rerender del provider */}
      <FriendsEvents />
      <NotificationEvents />
      <MessagesEvents />
      <PostEvents />

      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error("useSocket must be used inside SocketContextProvider");
  }
  return context;
};
