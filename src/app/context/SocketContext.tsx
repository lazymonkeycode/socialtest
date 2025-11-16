"use client"
import React, { createContext, useState,useRef, useContext, ReactNode, useEffect } from 'react';
/* import { Notification } from '../types'; // Asegúrate que la ruta a types/index.ts es correcta
import { v4 as uuidv4 } from 'uuid'; // Para generar IDs únicos para las notificaciones
import socketService from '../services/socketService'; // Importar socketService
import { useSelector } from 'react-redux';
import { RootState } from '../store/index';
import api from '../services/api' */
import { useUser } from './UserContext';
import io, { Socket } from 'socket.io-client';

import socketService from '../service/socket';
import { usePostsStore } from '../store/postStore';
import { SocketContextType } from '../types/socket';
import { User } from '../types/users';
import { useNotificationsStore } from '../store/notificationStore';
import { addCommentToPost } from '../actions/posts';
import { useUserStore } from '../store/userStore';

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketContextProvider: React.FC<{ children: ReactNode }> = ({ children }) => {

  //const [notifications, setNotifications] = useState<Notification[]>([]);

  const [unreadCount, setUnreadCount] = useState<number>(0);
  //const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  
  const userContext = useUser()
  const {addMessageToRoom} = useUserStore()
  
  const [onlineUsers, setOnlineUsers] = useState<User[] >([]);
    const [onlineFriends, setOnlineFriends] = useState<User[] >([]);
    const [offlineFriends, setOfflineFriends] = useState<User[] >([]);

  const [online,setOnline]  =  useState<boolean >(false);
  const socket = useRef<Socket|null>(null)
  const {addNotification,setNotifications,notifications}= useNotificationsStore()
  const {addPost,addComment}= usePostsStore()

  useEffect(() => {

    //console.log(userContext,"asdasudjhasd")
    //console.log(userContext)
    
    if(userContext?.currentUser && userContext.token ){

      socketService.onConnectionError =()=> {
        
        setOnline(false)
        console.log("asdkjahsdkjjashdkjasdasd")

      }

       socketService.onConnectionSuccess =()=> {
        
        setOnline(true)
        console.log("asdkjahsdkjjashdkjasdasd")

      }

       socketService.connect(userContext?.token ? userContext.token : "")  
    
       socket.current= socketService.getSocket() 

    socketService.on("user-connected",(data)=>{

        console.log(data,"datos del socket connecado")

        
        setOnlineUsers([data,...onlineUsers])
        

    })


    socketService.on("liked-post-notification",(data)=>{

        console.log(data,"datos del amigooooo !!!!! socket connecado")
        
        addNotification(data)
        //setOnlineFriends([data,...onlineFriends])

    })

    socketService.on("friend-connected",(data)=>{

        console.log(data,"datos del amigooooo !!!!! socket connecado")

        setOfflineFriends(prev=>{

          const friends = prev.filter((f)=>{
            return f._id !==data._id
          })

          return friends
         })
        
        setOnlineFriends([data,...onlineFriends])

    })

    socketService.on("friend-disconnected",(data)=>{

        console.log(data,"datos del socket connecado")

         setOnlineFriends(prev=>{

          const friends = prev.filter((f)=>{
            return f._id !==data._id
          })

          return friends
         })
                 setOfflineFriends([data,...onlineFriends])

       // setOnlineUsers(onlineFriends.filter((user)=>user._id!= data._id ? true : false))


    })


        
   socketService.on("new-user-message",(data)=>{

        //console.log(data,"nuevooo post agregado pro tu amigoooo")
    console.log("asdalisdaksd")
        
      addMessageToRoom(data.roomId,data.message)
      /*    addNotification(data.notification)
        
         addComment(data.postId,data.comment) */

    })
       
    socketService.on("new-post-comment-notification",(data)=>{

        console.log(data,"nuevooo post agregado pro tu amigoooo")

        
         addNotification(data.notification)
        
         addComment(data.postId,data.comment)

    })
    
    socketService.on("new-post-notification",(data)=>{

        console.log(data,"nuevooo post agregado pro tu amigoooo")

        
         addNotification(data.notification)
        
         addPost(data.post)


    })
   

    socketService.on("follow",(data)=>{

        console.log(data,"someone is follow you")

        
         addNotification(data)


    })
    }

  

    
    // Calcular no leídas cuando cambian las notificaciones
   /*  const count = notifications.filter(n => !n.read).length;
    setUnreadCount(count); */
  }, []);

 /*  const addNotification = (notificationData: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: Notification = {
      ...notificationData,
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      read: false,
    };
    setNotifications(prev => [newNotification, ...prev].slice(0, 20)); // Limitar a 20 notificaciones
  };
 */
  // Función para añadir una notificación que ya viene con id, timestamp y read (del backend)
  /* const addRawNotification = (notification: Notification) => {
    setNotifications([...notifications, notification]);
  };

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };
 */
  useEffect(() => {


   /*  async function _fetchNotifications() {
      if(user?.role){

      }else{
        const data = await api.fetchNotifications()
        console.log(data)
        setNotifications(data || [])
      }
     
    } */


  /*   if (isAuthenticated && user) {


      _fetchNotifications()

      socketService.connect();
      console.log('NotificationContext: Socket connected for user:', user._id);

      const handleNewNotification = (notification: Notification) => {
        console.log('Raw notification received from socket:', notification);
        // Aquí asumimos que la notificación del backend ya tiene id, timestamp y read (probablemente false)
        addRawNotification(notification);
      };

      const handleAdminActivity = (notification: Notification) => {
        console.log('Admin activity notification received:', notification);
        // Para notificaciones de actividad de admin, solo mostrar si el usuario es admin o collector
        if ((user as any).role === 'admin' || (user as any).role === 'collector') {
          addRawNotification(notification);
        }
      };

      socketService.on('new-notification', handleNewNotification);

      // socketService.on('new-notification', handleAdminActivity); // Para usuarios del sistema
      socketService.on('new-admin-notification', handleAdminActivity); // Para usuarios del sistema

      // Aquí podrías cargar notificaciones iniciales/persistidas si es necesario
      // Ejemplo: fetchInitialNotifications();

      return () => {
        console.log('NotificationContext: Disconnecting socket for user:', user._id);
        socketService.off('new_notification', handleNewNotification);
        socketService.off('newNotification', handleAdminActivity);


        // No desconectar globalmente aquí, podría ser usado por otros contextos.
        // socketService.disconnect(); // Desconectar solo si este es el único consumidor
      };
    } else {
      // Si no está autenticado, asegurarse de que no haya listeners activos de notificaciones.
      socketService.off('new_notification');
      socketService.off('newNotification');
      // Opcionalmente desconectar si es el momento adecuado:
      // socketService.disconnect(); 
    } */
  }, []);

  return (
    <SocketContext.Provider
      value={{
        
        unreadCount,
        onlineUsers,
        socket,
        onlineFriends,
        setOnlineFriends,
        setOfflineFriends,
        offlineFriends,
        online
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}; 