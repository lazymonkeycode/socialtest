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








    
      try {
        displayStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
        });
        setScreenStream(displayStream);

        displayStream
          .getTracks()
          .forEach((t) => pc!.addTrack(t, displayStream!));
        if (localScreenRef.current)
          localScreenRef.current.srcObject = displayStream;
        console.log("Local displayStream obtained:", displayStream);
      } catch (err) {
        console.warn("Could not get display media:", err);
      }

      // --- Cámara ---

      if (camEnabled) {
        try {
          camStream = await navigator.mediaDevices.getUserMedia({
            video: true,
          });
          setCamStream(camStream);
          camStream.getTracks().forEach((t) => pc!.addTrack(t, camStream!));
          if (localCamRef.current) localCamRef.current.srcObject = camStream;
          console.log("Local camera obtained:", camStream);
        } catch (err) {
          console.warn("Could not get camera:", err);
        }
      }

      if (micEnabled) {
        // --- Micrófono ---

        try {
          micStream = await navigator.mediaDevices.getUserMedia({
            audio: true,
          });
          setMicStream(micStream);
          micStream
            .getAudioTracks()
            .forEach((t) => pc!.addTrack(t, micStream!));
          if (localAudioRef.current)
            localAudioRef.current.srcObject = micStream;
          console.log("Local microphone obtained:", micStream);
        } catch (err) {
          console.warn("Could not get microphone:", err);
        }
      }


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



      import React, { useEffect, useRef, useState } from "react";
      import { useCallStore } from "@/app/store/callStore";
      
      export default function Calling() {
        const {
          localCamRef,
          remoteCamRef,
          localScreenRef,
          localAudioRef,
          remoteScreenRef,
      
          callState,
          incomingCall,
          targetUser,
      
          camEnabled,
          micEnabled,
          screenEnabled,
      
          toggleMic,
          toggleCam,
          toggleScreen,
          endCall,
      
          setVideoConstraints,
          setAudioConstraints,
        } = useCallStore();
      
        const [elapsed, setElapsed] = useState(0);
        const [showVideoSettings, setShowVideoSettings] = useState(false);
        const [showAudioSettings, setShowAudioSettings] = useState(false);
      
        const ringRef = useRef(null);
      
        // ======================
        // RINGER SOUND
        // ======================
        useEffect(() => {
          
            if (ringRef.current) {
              ringRef.current.pause();
              ringRef.current = null;
            }
          
        }, [callState]);
      
        // ======================
        // TIMER
        // ======================
        useEffect(() => {
         
        }, [callState]);
      
        function formatTime(sec:any) {
          const m = Math.floor(sec / 60);
          const s = sec % 60;
          return `${m}:${s.toString().padStart(2, "0")}`;
        }
      
        return (
          <div className="p-4">
            {/* ================= CALLING SCREEN ================= */}
            
      
            {/* ================= IN CALL SCREEN ================= */}
          
            {/* ==========================
                 VIDEO SETTINGS MODAL
            =========================== */}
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
        );
      }
      