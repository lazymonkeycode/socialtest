
import React from 'react'
import { useCallStore } from '@/app/store/callStore';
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
                
              } = useCallStore();
  return (
    <>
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

    </>
  )
}
