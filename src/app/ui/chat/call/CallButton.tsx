import { useSocket } from "@/app/context/SocketContext";
import { useUser } from "@/app/context/UserContext";
import { useCallStore } from "@/app/store/callStore";
import { useUserStore } from "@/app/store/userStore";
import React, { useContext } from "react";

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

      const pc = createPeerConnection(
        String(friend._id),
        socket,
        String(userContext.currentUser?._id)
      );
      setPC(pc);

      let micStream: MediaStream | null = null;
      let displayStream: MediaStream | null = null;
      let camStream: MediaStream | null = null;

      // --- Pantalla ---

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
      // --- Crear offer si hay al menos un track ---
      const hasTracks = [displayStream, camStream, micStream].some(
        (s) => s && s.getTracks().length > 0
      );
      if (!hasTracks) {
        console.warn("No local tracks available, call not started");
        return;
      }

      const offer = await pc!.createOffer();
      await pc!.setLocalDescription(offer);
      console.log("Offer created and local description set");

      socket.emit("call-user", {
        to: String(friend?._id),
        fromId: userContext.currentUser?._id,
        offer,
      });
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
