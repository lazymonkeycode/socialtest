"use client";

import { useEffect, useState ,useRef} from "react";
import { useCallStore } from "@/app/store/callStore";
import { useSocket } from "@/app/context/SocketContext";
import { useUser } from "@/app/context/UserContext";
import { useUserStore } from "@/app/store/userStore";
import Calling from "./Calling";
import Ringing from "./Ringing";
import InCall from "./InCall";

export default function CallUI() {
  const {
  
    remoteScreenRef,
    setIsCallModalOpen,
    isCallModalOpen,
    camStream,
    screenEnabled,
    screenStream,
    callState,
    micStream,
    pc
  } = useCallStore();

  const SocketContext = useSocket();
  const userContext = useUserStore();

const localScreenRef = useRef<HTMLVideoElement | null>(null);
const localCamRef = useRef<HTMLVideoElement | null>(null);
const localAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
   /*  return () => {}; */
  }, [callState]);
 



  useEffect(() => {
   
  }, [ isCallModalOpen,pc]);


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
   // console.log(remoteScreenRef, localScreenRef);
  }
 
  if (callState == "ringing") {
   // console.log("ringggggggggg",remoteScreenRef, localScreenRef);
  }

  

  return (
    <>
      {isCallModalOpen && (
        <div className="fixed inset-0 bg-white bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white/10 border border-white/20 rounded-2xl p-6 shadow-xl backdrop-blur-xl w-[360px] text-center text-white">
            {/* --- Estado de llamada --- */}
           
           <Calling localScreenRef={localScreenRef}></Calling>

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
