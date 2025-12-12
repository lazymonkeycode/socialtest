import React, { useEffect,useState } from "react";
import { useCallStore } from "@/app/store/callStore";
import { useSocket } from "@/app/context/SocketContext";
export default function InCall({ closeModal }: { closeModal: () => void }) {
  const SocketContext = useSocket();
  const socket = SocketContext.socket.current;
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
    volume,
    setVolume,
    pc,
    speaking,
    callState,
  } = useCallStore();


  const [elapsed, setElapsed] = useState(0);
  useEffect(()=>{

    console.log(remoteAudioRef,remoteCamRef,remoteScreenRef,"sssssssssssssssss")

     if (callState === "inCall") {
      const interval = setInterval(() => setElapsed((s) => s + 1), 1000);
      return () => clearInterval(interval);
    } else {
      setElapsed(0);
    }
  },[])



    function formatTime(sec:any) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  }


  return (
    <>

    {callState === "inCall" && (
        <div className="flex flex-col items-center gap-4">

          <h1 className="text-xl font-bold">Llamada en curso</h1>
          <p className="text-lg">{formatTime(elapsed)}</p>

        <video
            ref={remoteScreenRef}
            autoPlay
            playsInline
            className="rounded-lg w-full bg-black/60"
          />
         
          <video
            ref={remoteCamRef}
            autoPlay
            playsInline
            className="rounded-lg w-full bg-black/60"
          />

          <audio ref={remoteAudioRef} autoPlay muted />

          <div className="flex gap-3 mt-4">
            <button
              onClick={toggleMic}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg"
            >
              {micEnabled ? "Mute" : "Unmute"}
            </button>

            <button
              onClick={toggleCam}
              className="px-4 py-2 bg-green-600 text-white rounded-lg"
            >
              {camEnabled ? "Apagar Cam" : "Encender Cam"}
            </button>

            <button
              onClick={toggleScreen}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg"
            >
              {screenEnabled ? "Detener Pantalla" : "Compartir Pantalla"}
            </button>

            <button
              onClick={endCall}
              className="px-4 py-2 bg-red-600 text-white rounded-lg"
            >
              Finalizar Llamada
            </button>
          </div>
        </div>
      )}
      
    </>
  );
}



/**!SECTION
 * 
 *   {callState === "in-call" && (
        <div className="flex flex-col items-center gap-4">

          <h1 className="text-xl font-bold">Llamada en curso</h1>
          <p className="text-lg">{formatTime(elapsed)}</p>

         
          <video
            ref={remoteCamRef}
            autoPlay
            playsInline
            className="rounded-lg w-full bg-black/60"
          />

          <div className="flex gap-3 mt-4">
            <button
              onClick={toggleMic}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg"
            >
              {micEnabled ? "Mute" : "Unmute"}
            </button>

            <button
              onClick={toggleCam}
              className="px-4 py-2 bg-green-600 text-white rounded-lg"
            >
              {camEnabled ? "Apagar Cam" : "Encender Cam"}
            </button>

            <button
              onClick={toggleScreen}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg"
            >
              {screenEnabled ? "Detener Pantalla" : "Compartir Pantalla"}
            </button>

            <button
              onClick={endCall}
              className="px-4 py-2 bg-red-600 text-white rounded-lg"
            >
              Finalizar Llamada
            </button>
          </div>
        </div>
      )}

 */