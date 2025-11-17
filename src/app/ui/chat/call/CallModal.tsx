"use client"

import { useEffect,useState } from "react";
import { useCallStore } from "@/app/store/callStore";
import { useSocket } from "@/app/context/SocketContext";
import { useUser } from "@/app/context/UserContext";

export default function CallUI() {
  const {
    localCamRef,
    remoteCamRef,
    localScreenRef,
    localAudioRef,
    remoteScreenRef,
    setIsCallModalOpen,
    isCallModalOpen,
    inCall,
    incomingCall,
    pc,
    targetUser,
    localStream,
    remoteStream,
    micEnabled,
    camEnabled,
    screenEnabled,
    toggleMic,
    toggleCam,
    toggleScreen,
    endCall,
    volume,
    setVolume,
    speaking,
    callState,
    setCallState,
   createPeerConnection,
   setTargetUser,
   setIncomingCall,
   setPC,

  } = useCallStore();

  const SocketContext = useSocket();
  const userContext = useUser();
  const socket = SocketContext.socket.current
  const closeModal = () => setIsCallModalOpen(false);


  
  
  const answerCall = async () => {
  console.log("Answer button clicked",pc);
  if (!incomingCall || !socket || !userContext?.currentUser){
    console.log("asldkasdasd que es estoy")
    return
  }

  const myId = String(userContext.currentUser._id);
  console.log(myId,"MI ID")
   // Usar pc del store
  let connection = pc;

  console.log(connection,"conneccion")
  if (!connection) {
    connection = createPeerConnection(incomingCall.from, socket, myId);
    setPC(connection);
  }
  

console.log(incomingCall,"incommingggggggggggg")
   await connection!.setRemoteDescription(new RTCSessionDescription(incomingCall.offer));
    console.log("Remote description set");

  console.log(connection)

 
};


/* const endCall = () => {
  // 1️⃣ Detener todos los tracks locales
  if (localStream) localStream.getTracks().forEach(t => t.stop());
  if (screenStream) screenStream.getTracks().forEach(t => t.stop());

  // 2️⃣ Limpiar refs
  if (localCamRef.current) localCamRef.current.srcObject = null;
  if (localScreenRef.current) localScreenRef.current.srcObject = null;
  if (localAudioRef.current) localAudioRef.current.srcObject = null;
  if (remoteCamRef.current) remoteCamRef.current.srcObject = null;
  if (remoteScreenRef.current) remoteScreenRef.current.srcObject = null;
  if (remoteAudioRef.current) remoteAudioRef.current.srcObject = null;

  // 3️⃣ Cerrar la conexión WebRTC
  if (pc) {
    pc.ontrack = null;
    pc.onicecandidate = null;
    pc.close();
  }

  // 4️⃣ Resetear estados en el store
  setLocalStream(null);
  setScreenStream(null);
  setRemoteStream(null);
  setPC(null);
  setInCall(false);
  setIncomingCall(null);
  setTargetUser(null);

  // 5️⃣ Detener cualquier detector de voz activo
  setSpeaking(false);
  setRemoteSpeaking(false);

  // 6️⃣ Cerrar modal
  setIsCallModalOpen(false);
}; */

  return (
    <>
      {isCallModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white/10 border border-white/20 rounded-2xl p-6 shadow-xl backdrop-blur-xl w-[360px] text-center text-white">

            {/* --- Estado de llamada --- */}
            {(callState =="calling") && !incomingCall && (
              <div>
                <h2 className="text-xl font-semibold mb-2">Llamando a {targetUser?.username}</h2>
                <div className="animate-pulse text-4xl">📞</div>
              </div>
            )}

            {incomingCall && callState=="ringing" && (
              <div>
                <h2 className="text-xl font-semibold mb-2">{targetUser?.username} te está llamando</h2>
                <button
                  onClick={async() =>
                    await answerCall()
                  }
                  className="px-4 py-2 bg-green-500 text-white rounded-xl w-full mt-4"
                >
                  Contestar
                </button>
              </div>
            )}

            {/* --- Llamada en curso --- */}
            {inCall && (
              <div>
                <h2 className="text-xl font-semibold mb-4">
                  En llamada con {targetUser?.username}
                </h2>

                {/* --- Sección de videos --- */}
                <div className="flex flex-col gap-4">

                  {/* Cámara local */}
                  <video
                    ref={localCamRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full rounded-xl bg-black/40"
                  />

                  {/* Cámara remota */}
                  <video
                    ref={remoteCamRef}
                    autoPlay
                    playsInline
                    className="w-full rounded-xl bg-black/40"
                  />

                  {/* Pantalla local */}
                  {screenEnabled && (
                    <video
                      ref={localScreenRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full rounded-xl bg-black/40"
                    />
                  )}

                  {/* Pantalla remota */}
                  <video
                    ref={remoteScreenRef}
                    autoPlay
                    playsInline
                    className="w-full rounded-xl bg-black/40"
                  />
                </div>

                {/* --- Indicador de voz --- */}
                <div className="mt-3 w-full flex flex-col items-center">
                  <div className="text-sm">Tu voz</div>
                  <div className="w-40 h-2 bg-white/20 rounded-full overflow-hidden mt-1">
                    <div
                      style={{ width: speaking ? "100%" : "15%" }}
                      className={`h-full transition-all duration-150 ${
                        speaking ? "bg-green-400" : "bg-white/40"
                      }`}
                    />
                  </div>
                </div>

                {/* --- Controles --- */}
                <div className="flex flex-col gap-3 mt-4">

                  {/* Mute mic */}
                  <button
                    onClick={toggleMic}
                    className="px-4 py-2 rounded-xl bg-white/20"
                  >
                    {micEnabled ? "🔊 Mutear mic" : "🔇 Activar mic"}
                  </button>

                  {/* Toggle cam */}
                  <button
                    onClick={toggleCam}
                    className="px-4 py-2 rounded-xl bg-white/20"
                  >
                    {camEnabled ? "📷 Apagar cámara" : "📸 Encender cámara"}
                  </button>

                  {/* Toggle screen */}
                  <button
                    onClick={toggleScreen}
                    className="px-4 py-2 rounded-xl bg-white/20"
                  >
                    {screenEnabled ? "🖥️ Ocultar pantalla" : "🖥️ Compartir pantalla"}
                  </button>

                  {/* Volumen */}
                  <div className="mt-2">
                    <div className="text-sm mb-1">Volumen</div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={volume}
                      onChange={(e) => setVolume(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>

                  {/* End call */}
                  <button
                    onClick={endCall}
                    className="px-4 py-2 bg-red-500 text-white rounded-xl w-full mt-4"
                  >
                    Finalizar Llamada
                  </button>

                  {/* Solo cerrar modal sin cortar */}
                  <button
                    onClick={closeModal}
                    className="px-4 py-2 bg-white/20 rounded-xl w-full"
                  >
                    Ocultar ventana
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
