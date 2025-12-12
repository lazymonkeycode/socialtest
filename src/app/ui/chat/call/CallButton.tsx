import { useSocket } from "@/app/context/SocketContext";
import { useUser } from "@/app/context/UserContext";
import { useCallStore } from "@/app/store/callStore";
import { useUserStore } from "@/app/store/userStore";
import React, { useContext, useRef } from "react";
import WebRTCClient from "@/lib/webrtc2";
import { MediaManager } from "@/lib/MediaManager";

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
    rtcClientRef,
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
    toggleMic,
  } = useCallStore();
  const SocketContext = useSocket();
  const userContext = useUserStore();
  const { currentUser } = userContext;
  const clientRef = useRef<WebRTCClient | null>(null);
  /* 
  if (!SocketContext.online || !userContext || !userContext.currentUser || !userContext.currentUser._id)
    return;
 */
  console.log(SocketContext.online);
  // const myId = targetUser?._id;
  const socket = SocketContext.socket.current;

  const startCall = async () => {
    try {
      console.log("Starting call...");

      if (!socket) {
        console.log("Not sender or socket not ready");
        throw new Error("Socket Unavailable");
      }

      rtcClientRef.current = new WebRTCClient({
        socket,
        myId: currentUser?._id!,
        remoteId: String(friend._id),

onRemoteStream: (stream, kind, label) => {
  console.log("onRemoteStream:", { kind, label, tracks: stream.getTracks().map(t => t.kind) });

  // Distinción robusta: usar track.getSettings() si querés comprobar de nuevo
  const track = kind === "audio" ? stream.getAudioTracks()[0] : stream.getVideoTracks()[0];
  const settings = track?.getSettings ? track.getSettings() : {};
  const isScreen = (settings as any).displaySurface !== undefined || label === "screen";

  if (kind === "video") {
    if (isScreen) {
      if (remoteScreenRef.current) {
        remoteScreenRef.current.srcObject = stream;
        remoteScreenRef.current.play()?.catch(()=>{});
      } else console.warn("remoteScreenRef no existe aún");
    } else {
      if (remoteCamRef.current) {
        remoteCamRef.current.srcObject = stream;
        remoteCamRef.current.play()?.catch(()=>{});
      } else console.warn("remoteCamRef no existe aún");
    }
  } else if (kind === "audio") {
    if (remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = stream;
      remoteAudioRef.current.play()?.catch(()=>{});
    } else console.warn("remoteAudioRef no existe aún");
  }
}
,        /*  onRemoteStream: (stream, kind, label) => {
          const track =
            kind === "audio"
              ? stream.getAudioTracks()[0]
              : stream.getVideoTracks()[0];

          if (!track) return;

          const settings = track.getSettings();
          const isScreen = settings.displaySurface !== undefined;
          const isCamera = kind === "video" && !isScreen;
          const isMic = kind === "audio";

          console.log("REMOTE TRACK:", {
            kind,
            label: track.label,
            settings,
            isScreen,
            isCamera,
            isMic,
          });

          // VIDEO
          if (isCamera && remoteCamRef.current) {
            remoteCamRef.current.srcObject = stream;
          }

          if (isScreen && remoteScreenRef.current) {
            remoteScreenRef.current.srcObject = stream;
          }

          // AUDIO
          if (isMic && remoteAudioRef.current) {
            remoteAudioRef.current.srcObject = stream;

            // ======== DETECTOR DE VOZ ========
            const audioTrack = track;
            /* if (audioTrack) {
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
        const speaking = avg > 10;
        console.log("remote speaking:", speaking);
        requestAnimationFrame(detectVoice);
      };

      detectVoice();
    } */
       
        onLocalStream: (stream, info) => {
          /*   if (info.isCamera && localCamRef.current) {
          localCamRef.current.srcObject = stream;
        }
      
        if (info.isScreen && localScreenRef.current) {
          localScreenRef.current.srcObject = stream;
        }
      
        if (info.hasAudio && localAudioRef.current) {
          localAudioRef.current.srcObject = stream;
        } */
          const store = useCallStore.getState();

          if (info.isCamera) {
            store.setCamStream(stream);
          }

          if (info.isScreen) {
            store.setScreenStream(stream);
          }

          if (info.hasAudio) {
            store.setMicStream(stream);
          }
        },
      });

      const con = rtcClientRef.current.createPeerConnection(true);

      //toggleMic()
      setPC(con);

      //   clientRef.current.createTranseivers()

      await rtcClientRef.current.createOffer(
        friend._id,
        String(userContext.currentUser?._id)
      );
      console.log("Call offer sent!");

      /* if(!clientRef.current.hasTracks()) throw new Error("no tracks to send ea");
       */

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
