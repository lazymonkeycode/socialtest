import React, { useRef ,useState,useEffect} from "react";
import { useCallStore } from "@/app/store/callStore";
import { useSocket } from "@/app/context/SocketContext";
import { useUserStore } from "@/app/store/userStore";
import WebRTCClient from "@/lib/webrtc2";


export default function Ringing() {
  const { currentUser } = useUserStore();
  const SocketContext = useSocket();
  const clientRef = useRef<WebRTCClient | null>(null);
  
  const {
    localCamRef,
    remoteCamRef,
    localScreenRef,
    localAudioRef,
    remoteScreenRef,
    remoteAudioRef,
    incomingCall,
    targetUser,
    setPC,
    pcRef,
    rtcClientRef,
    pc,
    setCallState,
    setIncomingCall,
    callState,
  screenEnabled,
  micEnabled,
  camEnabled,  
          toggleMic,
          toggleCam,
          toggleScreen,
          endCall,
      camStream,
      screenStream,
      micStream,
          setVideoConstraints,
          setAudioConstraints,
  } = useCallStore();

    const [elapsed, setElapsed] = useState(0);
          const [showVideoSettings, setShowVideoSettings] = useState(false);
          const [showAudioSettings, setShowAudioSettings] = useState(false);
        
          const ringRef = useRef(null);
        const socket = useSocket()
          const user = useUserStore()

      useEffect(() => {
          

       /*  if (callState === "ringing") {
      ringRef.current = new Audio("/sounds/ring.mp3");
      ringRef.current.loop = true;
      ringRef.current.play().catch(() => {});
    }
            if (ringRef.current) {
              ringRef.current.pause();
              ringRef.current = null;
            } */
          
         if(screenStream && localScreenRef.current) localScreenRef.current.srcObject=screenStream
    if(camStream && localCamRef.current) localCamRef.current.srcObject= camStream
    if(micStream && localAudioRef.current) localAudioRef.current.srcObject=micStream
      
  },[screenEnabled,camEnabled,micEnabled])

  if (!currentUser) return null;

  /**
   * ==================================================
   *             ANSWER CALL (FIXED)
   * ==================================================
   */
  const answerCall = async () => {
    if (!incomingCall || !socket || !currentUser) return;

   
    
  if(!pcRef.current || !rtcClientRef.current) return 

    // ⚡4) Crear la answer y enviarla
    console.log(pcRef.current,rtcClientRef.current)
    await rtcClientRef.current._handleOffer(incomingCall.offer);

    // ⚡5) Cambiar estado
    setCallState("inCall");
    setIncomingCall(null);
  };

  return (
    <>
    {callState === "ringing" && incomingCall && (
        <div className="flex flex-col items-center gap-4">
          <h2 className="text-xl font-semibold mb-2">
            Llamada recivida de  {targetUser?.username}
          </h2>

          <div className="animate-pulse text-5xl">📞</div>

          {/* Local screen preview */}
          {screenEnabled && (
            <video
              ref={localScreenRef}
              autoPlay
              muted
              playsInline
              className="rounded-lg w-full bg-black/40"
            />
          )}

          {/* Local cam preview */}
          {camEnabled && (
            <video
              ref={localCamRef}
              autoPlay
              muted
              playsInline
              className="rounded-lg w-full bg-black/40"
            />
          )}

          {/* AUDIO (local microphone monitor) */}
          {micEnabled && (
            <audio ref={localAudioRef} autoPlay muted />
          )}

          {/* ================= CONTROLS ================= */}
          <div className="mt-4 flex gap-3">

            {/* MIC */}
            <button
              onClick={async()=>{
                console.log("asdkahsdjkasd123")
                await toggleMic()}}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg"
            >
              {micEnabled ? "Desactivar Mic" : "Activar Mic"}
            </button>

            {/* CAM */}
            <button
              onClick={async ()=>{
                  console.log("aslkdhasjkdjasaaaaaaaaaaaaa")
                await toggleCam()}}
              className="px-4 py-2 bg-green-600 text-white rounded-lg"
            >
              {camEnabled ? "Apagar Cam" : "Encender Cam"}
            </button>

            {/* SCREEN */}
            <button
              onClick={toggleScreen}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg"
            >
              {screenEnabled ? "Detener Pantalla" : "Compartir Pantalla"}
            </button>
          </div>

          {/* SETTINGS BUTTONS */}
          <div className="mt-4 flex gap-3">

            <button
              onClick={() => setShowVideoSettings(true)}
              className="px-3 py-2 bg-gray-700 text-white rounded-md"
            >
              Configurar Video
            </button>

            <button
              onClick={() => setShowAudioSettings(true)}
              className="px-3 py-2 bg-gray-700 text-white rounded-md"
            >
              Configurar Audio
            </button>
          </div>

          <button
            onClick={()=>endCall(socket.socket.current,String(currentUser._id))}
            className="mt-6 px-4 py-2 bg-red-600 text-white rounded-lg"
          >
            Cancelar Llamada ❌
          </button>
          <button
            onClick={answerCall}
            className="px-4 py-2 bg-green-500 text-white rounded-xl w-full mt-4"
          >
            Contestar
          </button>
      </div>
      )}
     
    </>
  );
}
