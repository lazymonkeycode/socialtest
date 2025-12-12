import React, { useEffect, useState,useRef } from "react";
import { useCallStore } from "@/app/store/callStore";
import { useSocket } from "@/app/context/SocketContext";
import { useUserStore } from "@/app/store/userStore";

export default function Calling({}) {
  const {
    localCamRef,
    remoteCamRef,
    localScreenRef,
    localAudioRef,
    remoteScreenRef,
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
    speaking,
    callState,
    setVideoConstraints,
    setAudioConstraints,
  } = useCallStore();

  const [showSettings, setShowSettings] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [showVideoSettings, setShowVideoSettings] = useState(false);
  const [showAudioSettings, setShowAudioSettings] = useState(false);
    const ringRef = useRef(null);
  const socket = useSocket()
  const user = useUserStore()
  useEffect(()=>{
    /*  if (callState === "calling") {
      ringRef.current = new Audio("/sounds/ring.mp3");
      ringRef.current.loop = true;
      ringRef.current.play().catch(() => {});
    } */
   if(screenStream && localScreenRef.current) localScreenRef.current.srcObject=screenStream
    if(camStream && localCamRef.current) localCamRef.current.srcObject= camStream
    if(micStream && localAudioRef.current) localAudioRef.current.srcObject=micStream
      
  },[screenEnabled,camEnabled,micEnabled])

  return (
    <>
      {callState === "calling" && !incomingCall && (
        <div className="flex flex-col items-center gap-4">
          <h2 className="text-xl font-semibold mb-2">
            Llamando a {targetUser?.username}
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
            <audio ref={localAudioRef} autoPlay  />
          )}

          {/* ================= CONTROLS ================= */}
          <div className="mt-4 flex gap-3">

            {/* MIC */}
            <button
              onClick={toggleMic}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg"
            >
              {micEnabled ? "Desactivar Mic" : "Activar Mic"}
            </button>

            {/* CAM */}
            <button
              onClick={toggleCam}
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
            onClick={()=>{endCall(socket.socket.current,String(user.currentUser?._id))} }
            className="mt-6 px-4 py-2 bg-red-600 text-white rounded-lg"
          >
            Cancelar Llamada ❌
          </button>

          {showVideoSettings && (
              <div className="fixed inset-0 bg-black/70 flex items-center justify-center">
                <div className="bg-white p-4 rounded-lg">
                  <h2 className="font-bold text-lg">Configuración de Video</h2>
      
                  <button
                    onClick={() => setVideoConstraints({ width: 640, height: 480 })}
                    className="px-3 py-2 bg-gray-900 text-white rounded-md mt-3"
                  >
                    640x480
                  </button>
      
                  <button
                    onClick={() => setVideoConstraints({ width: 1280, height: 720 })}
                    className="px-3 py-2 bg-gray-900 text-white rounded-md mt-3"
                  >
                    720p
                  </button>
      
                  <button
                    onClick={() => setShowVideoSettings(false)}
                    className="mt-4 px-4 py-2 bg-red-500 text-white rounded-lg"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            )}
      
            {/* ==========================
                 AUDIO SETTINGS MODAL
            =========================== */}
            {showAudioSettings && (
              <div className="fixed inset-0 bg-black/70 flex items-center justify-center">
                <div className="bg-white p-4 rounded-lg">
                  <h2 className="font-bold text-lg">Configuración de Audio</h2>
      
                  <button
                    onClick={() =>
                      setAudioConstraints({
                        echoCancellation: true,
                        noiseSuppression: true,
                      })
                    }
                    className="px-3 py-2 bg-gray-900 text-white rounded-md mt-3"
                  >
                    Activar Cancelación de Eco / Ruido
                  </button>
      
                  <button
                    onClick={() =>
                      setAudioConstraints({
                        echoCancellation: false,
                        noiseSuppression: false,
                      })
                    }
                    className="px-3 py-2 bg-gray-900 text-white rounded-md mt-3"
                  >
                    Desactivar filtros
                  </button>
      
                  <button
                    onClick={() => setShowAudioSettings(false)}
                    className="mt-4 px-4 py-2 bg-red-500 text-white rounded-lg"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            )}
      </div>
      )}
    </>
  );
}
