"use client";

import { useEffect, useState } from "react";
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
    camStream,
    
    localStream,
    screenStream,
    remoteStream,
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
    setCallState,
    createPeerConnection,
    setTargetUser,
    setIncomingCall,
    setPC,
  } = useCallStore();

  const SocketContext = useSocket();
  const userContext = useUser();

  if (!SocketContext || !SocketContext.socket || !userContext || !userContext.currentUser || !userContext.currentUser._id)
    return;

  // const myId = targetUser?._id;
  const socket = SocketContext.socket.current;

  
  const closeModal = () => setIsCallModalOpen(false);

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
  if (callState == "inCall") {
    console.log(remoteScreenRef, localScreenRef);
  }
  const answerCall = async () => {
    console.log("Answer button clicked", pc);
    if (!incomingCall || !socket || !userContext?.currentUser) {
      return;
    }

    const myId = String(userContext.currentUser._id);

    // 1️⃣ Crear peer connection si aún no existe
    let connection = pc;
    if (!connection) {
      connection = createPeerConnection(incomingCall.from, socket, myId);
      setPC(connection); // actualizar store
    }

    await connection!.setRemoteDescription(
      new RTCSessionDescription(incomingCall.offer)
    );
    console.log("Remote description set");

    try {
      if (!connection) throw new Error("pc es nulll pete");

      let camStream: MediaStream | null = null;
      let displayStream: MediaStream | null = null;
      let micStream: MediaStream | null = null;

      try {
        if (camEnabled) {
          camStream = await navigator.mediaDevices.getUserMedia({
            video: true,
          });
          camStream
            .getTracks()
            .forEach((t) => connection!.addTrack(t, camStream!));
          if (localCamRef.current) localCamRef.current.srcObject = camStream;
          console.log("Local camera obtained:", camStream);
        }
      } catch (err) {
        console.warn("Could not get camera:", err);
      }

      if (localCamRef.current) localCamRef.current.srcObject = camStream;
      if (localAudioRef.current) localAudioRef.current.srcObject = micStream;
      //setLocalStream(camStream);

      // 3️⃣ Oconnectionional: compartir pantalla si está activada
      if (screenEnabled) {
        try {
          displayStream = await navigator.mediaDevices.getDisplayMedia({
            video: true,
            audio: true,
          });
          displayStream
            .getTracks()
            .forEach((t) => connection!.addTrack(t, displayStream!));
          if (localScreenRef.current)
            localScreenRef.current.srcObject = displayStream;
          console.log("Local displayStream obtained:", displayStream);
        } catch (err) {
          console.warn("Could not get display media:", err);
        }
      }

      // --- Micrófono ---

      try {
        micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        micStream
          .getAudioTracks()
          .forEach((t) => connection!.addTrack(t, micStream!));
        if (localAudioRef.current) localAudioRef.current.srcObject = micStream;
        console.log("Local microphone obtained:", micStream);
      } catch (err) {
        console.warn("Could not get microphone:", err);
      }

      const hasTracks = [displayStream, camStream, micStream].some(
        (s) => s && s.getTracks().length > 0
      );
      if (!hasTracks) {
        console.warn("No local tracks available, call not started");
        throw new Error("no local tracks available finishing call");
      }

      // 4️⃣ Crear answer y set local description
      const answer = await connection.createAnswer();
      await connection.setLocalDescription(answer);
      console.log("Local description (answer) set");

      // 5️⃣ Enviar respuesta al usuario remoto
      socket.emit("answer-call", {
        to: incomingCall.from,
        fromId: myId,
        answer,
      });
      console.log("Answer sent");

      // 6️⃣ Actualizar estados
      //setInCall(true);
      setCallState("inCall");
      setIncomingCall(null);
    } catch (err) {
      console.error("Error answering call:", err);

      endCall(socket, String(targetUser?._id));
    }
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
        <div className="fixed inset-0 bg-white bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white/10 border border-white/20 rounded-2xl p-6 shadow-xl backdrop-blur-xl w-[360px] text-center text-white">
            {/* --- Estado de llamada --- */}
            {callState == "calling" && !incomingCall && (
              <div>
                <h2 className="text-xl font-semibold mb-2">
                  Llamando a {targetUser?.username}
                </h2>
                <div className="animate-pulse text-4xl">📞</div>
                {/* 👇 AGREGA ESTO */}
                {screenEnabled && (
                  <video
                    ref={localScreenRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full mt-4 rounded-lg bg-black/40"
                  />
                )}
                <button
                  onClick={() => {
                    console.log("LOCAL SCREEN REF:", localScreenRef.current);
                    console.log(
                      "LOCAL STREAM:",
                      localScreenRef.current?.srcObject
                    );
                  }}
                >
                  Debug Screen
                </button>
                {/* 👇 AGREGA ESTO */}
                {camEnabled && (
                  <video
                    ref={localCamRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full mt-4 rounded-lg bg-black/40"
                  />
                )}

                {/* 👇 AGREGA ESTO */}
                {micEnabled && <audio ref={localAudioRef} autoPlay />}
              </div>
            )}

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

            {/* --- Llamada en curso --- */}
            {callState == "inCall" && (
              <div>
                <h2 className="text-xl font-semibold mb-4">
                  En llamada con {targetUser?.username}
                </h2>

                {/* --- Sección de videos --- */}
                <div className="flex flex-col gap-4">
                  {/* Cámara local */}
                  {/*  <video
                    ref={localCamRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full rounded-xl bg-black/40"
                  /> */}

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
                    {screenEnabled
                      ? "🖥️ Ocultar pantalla"
                      : "🖥️ Compartir pantalla"}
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
                    onClick={() => endCall(socket, String(targetUser?._id))}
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
