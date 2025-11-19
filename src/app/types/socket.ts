import { User } from "./users";
import { Socket } from "socket.io-client";
import { RefObject } from "react";
export interface SocketContextType {
 
  onlineUsers:User[];
  socket: RefObject<Socket | null>

  online:boolean
  /* addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  addRawNotification: (notification: Notification) => void; // Para notificaciones directas del socket
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearNotifications: () => void; */
}