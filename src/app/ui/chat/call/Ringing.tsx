import React,{useRef} from "react";
import { useCallStore } from "@/app/store/callStore";
import { useSocket } from "@/app/context/SocketContext";
import { useUserStore } from "@/app/store/userStore";
import WebRTCClient from "@/lib/WebRtc";


/**
 * component
 */
export default function Ringing({}) {
  const { currentUser } = useUserStore();
  const SocketContext = useSocket();
  const socket = SocketContext.socket.current;
  const clientRef = useRef<WebRTCClient | null>(null);

  const {
    localCamRef,
    remoteCamRef,
    localScreenRef,
    localAudioRef,
    remoteScreenRef,
    remoteAudioRef,
    setIsCallModalOpen,
    isCallModalOpen,
    incomingCall,
    targetUser,
    camStream,
    screenStream,
    micEnabled,
    camEnabled,
    screenEnabled,
    toggleMic,
    toggleCam,
    micStream,
    toggleScreen,
    endCall,
    pc,
    setPC,
    createPeerConnection,
    setCallState,
    setIncomingCall,
    volume,
    setVolume,
    speaking,
    callState,
  } = useCallStore();

  const answerCall = async () => {
    console.log("Answer button clicked", pc);
    if (!incomingCall || !socket || !currentUser) {
      return;
    }

    const myId = String(currentUser._id);

    // 1️⃣ Crear peer connection si aún no existe
    let connection = pc;

  
  
  clientRef.current = new WebRTCClient({
    socket,
    myId: currentUser._id!,
    remoteId: incomingCall.from,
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

  
     await clientRef.current.setRemoteDescription(incomingCall.offer)
    console.log("Remote description set");

  
  setPC(clientRef.current.createPeerConnection())




  };

  if (!currentUser) return null;
  return (
    <>
      {incomingCall && callState == "ringing" && (
        <div>
          <h2 className="text-xl font-semibold mb-2">
            {targetUser?.username} te está llamando
          </h2>
          <button
            onClick={async () => await answerCall()}
            className="px-4 py-2 bg-green-500 text-white rounded-xl w-full mt-4"
          >
            Contestar
          </button>
        </div>
      )}
    </>
  );
}
