"use client";

import { useEffect, useState } from "react";
import { useCallStore } from "@/app/store/callStore";
import { useSocket } from "@/app/context/SocketContext";
import { useUser } from "@/app/context/UserContext";
import { useUserStore } from "@/app/store/userStore";
import Calling from "./Calling";
import Ringing from "./Ringing";
import InCall from "./InCall";

export default function CallUI() {
  const {
    localCamRef,
    localScreenRef,
    localAudioRef,
    remoteScreenRef,
    setIsCallModalOpen,
    isCallModalOpen,
    camStream,
    screenStream,
    callState,
    micStream
  } = useCallStore();

  const SocketContext = useSocket();
  const userContext = useUserStore();



  useEffect(() => {
   /*  return () => {}; */
  }, [callState]);
 
  useEffect(() => {
    console.log("[CallUI] efecto screenStream/isCallModalOpen", {
      screenStream,
      isCallModalOpen,
      hasRef: !!localScreenRef.current,
    });
    
    if (!screenStream) return;
    
    if (localScreenRef.current) {
      console.log(
        "[CallUI] asignando localScreenRef.srcObject desde store:",
        screenStream
      );
      localScreenRef.current.srcObject = screenStream;
    } else {
      console.log(
        "[CallUI] localScreenRef.current aún no existe — se intentará asignar desde store.setScreenStream o al montar"
      );
    }
  }, [screenStream, isCallModalOpen]);


  
  useEffect(() => {
    console.log("[CallUI] efecto screenStream/isCallModalOpen", {
      micStream,
      isCallModalOpen,
      hasRef: !!localAudioRef.current,
    });

    if (!micStream) return;
    // si el video está montado, asignar
    if (localAudioRef.current) {
      console.log(
        "[CallUI] asignando localScreenRef.srcObject desde store:",
        screenStream
      );
      localAudioRef.current.srcObject = micStream;
    } else {
      console.log(
        "[CallUI] localmicRef.current aún no existe — se intentará asignar desde store.setmicStream o al montar"
      );
    }
  }, [micStream, isCallModalOpen]);



  useEffect(() => {
    console.log("[CallUI] efecto screenStream/isCallModalOpen", {
      camStream,
      isCallModalOpen,
      hasRef: !!localAudioRef.current,
    });

    if (!camStream) return;
    // si el video está montado, asignar
    if (localCamRef.current) {
      console.log(
        "[CallUI] asignando localScreenRef.srcObject desde store:",
        camStream
      );
     
      localCamRef.current.srcObject = camStream;
    } else {
      console.log(
        "[CallUI] localmicRef.current aún no existe — se intentará asignar desde store.setmicStream o al montar"
      );
    }
  }, [camStream, isCallModalOpen]);


  /* useEffect(() => {
  if (!screenStream) return;
  if (!localScreenRef.current) return;

  console.log("Restaurando pantalla desde store:", screenStream);
  localScreenRef.current.srcObject = screenStream;
}, [screenStream, isCallModalOpen]); */
  /*   useEffect(() => {
    if (localScreenRef.current && screenStream) {
      localScreenRef.current.srcObject = screenStream;
      localScreenRef.current.play().catch(console.error);
    }
  }, [localScreenRef, screenStream]);

 */

    if (!SocketContext || !SocketContext.online || !userContext || !userContext.currentUser || !userContext.currentUser._id)
    return;

  // const myId = targetUser?._id;
  const socket = SocketContext.socket.current;

  
  const closeModal = () => setIsCallModalOpen(false);
  if (callState == "inCall") {
    console.log(remoteScreenRef, localScreenRef);
  }
 
  if (callState == "ringing") {
    console.log("ringggggggggg",remoteScreenRef, localScreenRef);
  }

  

  return (
    <>
      {isCallModalOpen && (
        <div className="fixed inset-0 bg-white bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white/10 border border-white/20 rounded-2xl p-6 shadow-xl backdrop-blur-xl w-[360px] text-center text-white">
            {/* --- Estado de llamada --- */}
           
           <Calling></Calling>

            <Ringing></Ringing>

            {/* --- Llamada en curso --- */}
           
           <InCall closeModal={closeModal} >

           </InCall>
          </div>
        </div>
      )}
    </>
  );
}
