import { User } from "./users";

export interface SocketContextType {
  notifications: Notification[];
  unreadCount: number;
  onlineUsers:User[]
  /* addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  addRawNotification: (notification: Notification) => void; // Para notificaciones directas del socket
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearNotifications: () => void; */
}