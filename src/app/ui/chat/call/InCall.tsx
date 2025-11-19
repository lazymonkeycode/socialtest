import React from "react";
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
  } = useCallStore();

  return (
    <>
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
    </>
  );
}
