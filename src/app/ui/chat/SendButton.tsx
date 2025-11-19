"use client";
import React, { useState } from "react";
import { useSocket } from "@/app/context/SocketContext";
import { useUser } from "@/app/context/UserContext";
import { responseCookiesToRequestCookies } from "next/dist/server/web/spec-extension/adapters/request-cookies";
import { sendMessage } from "@/app/actions/messages";
import { useUserStore } from "@/app/store/userStore";
import { useRoomStore } from "@/app/store/roomStore";
interface Message {
  id: number;
  user: {
    id: number;
    name: string;
    avatar: string;
  };
  text: string;
  timestamp: Date;
}

type ChatMessage = {
  type: "text" | "image" | "video" | "audio" | "file";
  text?: string;
  file?: Blob | File;
  roomId?:string
  sender: string;
  receiver: string;
};

const SendButton = ({
  message,
  videoPreviewURL,
  audioPreviewURL,
  setMessages,
  setAudioPreviewURL,
  setVideoPreviewURL,
  setMessage,
  receiverId,
  roomId,
  friend
}: {
  message: string;
  videoPreviewURL: string | null;
  audioPreviewURL: string | null;
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  setAudioPreviewURL: (v: string | null) => void;
  setVideoPreviewURL: (v: string | null) => void;
  setMessage: (s: string) => void;
  receiverId: string;
  roomId: string;
  friend:any
}) => {

  const [newMessage,setNewMessage]= useState<any|null>(null )
  const socketContext = useSocket();
  if (!socketContext) return null;

  const userContext = useUserStore();

  if (!useSocket) return;

      const { addMessageToRoom,  } = useRoomStore()

  const handleSend =async (): Promise<void> => {
    if (!message && !videoPreviewURL && !audioPreviewURL) return;

    function blobToFile(blob: Blob, filename: string): File {
  return new File([blob], filename, { type: blob.type });
}
   
    const emitIfAvailable =async (msg: ChatMessage) => {
      if (
        !socketContext.online
      ){
        

          const form = new FormData();
          form.append("type", msg.type);
          form.append("from", msg.sender);
          form.append("to", msg.receiver);
          form.append("body", msg.text || "");

           // si hay archivo
  if (msg.file) {
    const file = blobToFile(msg.file, 
      msg.type === "audio" ? "audio.webm" : "video.webm"
    );
    form.append("file", file);
  }
                
        console.log("sin conexion enviando a la api")
       

        
   
          const message = await sendMessage(roomId,form)
          
          if(!message) return 
            console.log(message)
            setMessages((p:any)=>[...p,message.data])
          
          addMessageToRoom(roomId,message.data) 
          return 
        }
      try {
        if(!socketContext || !socketContext.socket || !socketContext.socket.current) return
        socketContext?.socket?.current.emit(
          "send-user-message",
          msg,
          (response: any) => {
            console.log("Respuesta del servidor:", response);
            if(response.status == "ok"){
              
               addMessageToRoom(roomId,response.message)
               setMessages((p) => [...p, {
                ...response.message,
                to:friend,
                from:userContext?.currentUser
              }]); 

            }
          }
        ); // descomenta si tienes socket
        console.log("Emit message:", msg);
      } catch (error) {
        console.log(error);
      }
    };

    
    if (videoPreviewURL) {
      fetch(videoPreviewURL)
        .then((r) => r.blob())
        .then((blob) => {
          const msg: ChatMessage = {
            type: "video",
            file: blob,
            text:message,
            roomId,
            sender: String(userContext?.currentUser?._id),
            receiver: receiverId,
          };
          emitIfAvailable(msg);
          //setMessages((p) => [...p, msg]);
          setVideoPreviewURL(null);
        });
    } else if (audioPreviewURL) {
      fetch(audioPreviewURL)
        .then((r) => r.blob())
        .then((blob) => {
          const msg: ChatMessage = {
            type: "audio",
            file: blob,
            text:message,
            roomId,
            sender: String(userContext?.currentUser?._id),
            receiver: receiverId,
          };
          emitIfAvailable(msg);
          setAudioPreviewURL(null);
        });
    } else {
      const msg: ChatMessage = {
        type: "text",
        text: message,
        sender: String(userContext?.currentUser?._id),
        receiver: receiverId,
        roomId
      };

      console.log(msg)
      emitIfAvailable(msg);
       //((p) => [...p, a]);
      setMessage("");
    }
  };

  return (
    <button
      onClick={handleSend}
      className="ml-2 bg-blue-600 text-white px-4 py-2 rounded-full hover:bg-blue-700"
    >
      ➤
    </button>
  );
};

export default SendButton;
