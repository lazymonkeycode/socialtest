import { useSocket } from "@/app/context/SocketContext";
import { useUser } from "@/app/context/UserContext";
import { useCallStore } from "@/app/store/callStore";
import { useUserStore } from "@/app/store/userStore";
import React, { useContext,useRef } from "react";
import WebRTCClient from "@/lib/WebRtc";

const CallButton = ({ friend }: { friend: any }) => {
  const {
    inCall,
    incomingCall,
    setIsCallModalOpen,
    pc,
    setPC,
    targetUser,
    remoteScreenRef,
    setRemoteStream,
    remoteCamRef,
    remoteStream,
    setLocalScreenRef,
    setLocalCamRef,
    setLocalAudioRef,
    localAudioRef,
    localCamRef,
    camEnabled,
    setScreenStream,
    micEnabled,
    setMicStream,
    micStream,
    screenEnabled,
    localScreenRef,
    remoteAudioRef,
    setRemoteSpeaking,
    createPeerConnection,
    setCamStream,
    camStream,
    setTargetUser,
    setCallState,
  } = useCallStore();
  const SocketContext = useSocket();
  const userContext = useUserStore();
  const {currentUser} = userContext
 const clientRef = useRef<WebRTCClient | null>(null);

  if (!SocketContext.online || !userContext || !userContext.currentUser || !userContext.currentUser._id)
    return;

  console.log(SocketContext.online)
  // const myId = targetUser?._id;
  const socket = SocketContext.socket.current;

  const startCall = async () => {
    try {
      console.log("Starting call...");
      if (!socket) {
        console.log("Not sender or socket not ready");
        throw new Error("Socket Unavailable");
        
      }

       
        clientRef.current = new WebRTCClient({
          socket,
          myId: currentUser?._id!,
          remoteId:String( incomingCall?.from),
          onRemoteStream: (stream,kind,label) => {
            
            if (kind === "video") {
              if (label.toLowerCase().includes("screen")) {
                if (remoteScreenRef.current)
                  remoteScreenRef.current.srcObject = stream;
              } else {
                if (remoteCamRef.current) remoteCamRef.current.srcObject = stream;
              }
            }
      
            if (kind === "audio") {
              if (remoteAudioRef.current) remoteAudioRef.current.srcObject = stream;
              
              // detector de voz remoto
              const audioTrack = stream.getAudioTracks()[0];
              if (audioTrack) {
                const audioContext = new AudioContext();
                const source = audioContext.createMediaStreamSource(
                  new MediaStream([audioTrack])
                );
                const analyser = audioContext.createAnalyser();
                analyser.fftSize = 512;
                const dataArray = new Uint8Array(analyser.frequencyBinCount);
      
                const detectVoice = () => {
                  analyser.getByteFrequencyData(dataArray);
                  const sum = dataArray.reduce((a, b) => a + b, 0);
                  const avg = sum / dataArray.length;
                  const isSpeaking = avg > 10; /* 
                setRemoteSpeaking(isSpeaking);
                requestAnimationFrame(detectVoice); */
                  console.log("is speaking");
                };
      
                detectVoice();
              }
            }
          
          
          },
          onLocalStream: (stream,info) => {
      
             if (info.isCamera && localCamRef.current) {
          localCamRef.current.srcObject = stream;
        }
      
        if (info.isScreen && localScreenRef.current) {
          localScreenRef.current.srcObject = stream;
        }
      
        if (info.hasAudio && localAudioRef.current) {
          localAudioRef.current.srcObject = stream;
        }
          },
        });
      
        
        
        
        setPC(clientRef.current.createPeerConnection())
      
      

  /*     let micStream: MediaStream | null = null;
      let displayStream: MediaStream | null = null;
      let camStream: MediaStream | null = null;
 */
      // --- Pantalla ---

      // --- Crear offer si hay al menos un track ---
     if(clientRef.current.hasTracks()) throw new Error("no tracks to send ea");
     

      await clientRef.current.createOffer( friend._id,String(userContext.currentUser?._id))
      console.log("Call offer sent!");

      setTargetUser({
        _id: friend._id,
        username: friend.username,
        avatar: friend.avatar,
      });

      setCallState("calling");
      setIsCallModalOpen(true);
      
    } catch (err) {
      console.error("Error starting call:", err);
    }
  };

  return (
    <>
      <div>
        {!inCall && !incomingCall && (
          <button
            onClick={async () => {
              await startCall();
            }}
            className="px-4 py-2 bg-blue-500 text-white rounded-xl shadow"
          >
            📞 Start Call
          </button>
        )}
      </div>
    </>
  );
};

export default CallButton;
