"use client";
import React, { useState, useEffect, useRef } from "react";
import { useSocket } from "@/app/context/SocketContext";
import { useUser } from "@/app/context/UserContext";
import CallUI from "../chat/call/CallModal";
import FriendRequest from "@/lib/database/schemas/friendRequest";
import { useCallStore } from "@/app/store/callStore";
import { useUserStore } from "@/app/store/userStore";
import { useFriendsStore } from "@/app/store/friendsStore";
import WebRTCClient from "@/lib/webrtc2";
interface SignalingSocket {
  emit: (event: string, payload: any) => void;
  on: (event: string, handler: (...args: any[]) => void) => void;
  off: (event: string, handler: (...args: any[]) => void) => void;
}

interface CallButtonProps {
  targetId: string;
}

interface CallMadePayload {
  from: string;
  offer: RTCSessionDescriptionInit;
}

interface CallAnsweredPayload {
  from: string;
  answer: RTCSessionDescriptionInit;
}

interface IceCandidatePayload {
  candidate: RTCIceCandidateInit | null;
}

const CallController = () => {
  const {
    setPC,
    pc,
    rtcClientRef,
    isCallModalOpen,
    callState,
    setIsCallModalOpen,
    targetUser,
    setTargetUser,
    setIncomingCall,
    incomingCall,
    localScreenRef,
    remoteAudioRef,
    remoteCamRef,
    remoteScreenRef,
    localAudioRef,
    localCamRef,
    setLocalAudioRef,
    pcRef,
    setCallState,
    endCall,
    createPeerConnection,
  } = useCallStore();

  const SocketContext = useSocket();
  const socket = SocketContext?.online ? SocketContext?.socket?.current : null;
  const userContext = useUserStore();
  const { isFriendOnline, getFriendById } = useFriendsStore();
  console.log("petes!");

  /*   useEffect(() => {
  if (modalOpen && localVideoRef.current && localStreamRef.current) {
    localVideoRef.current.srcObject = localStreamRef.current;
    localVideoRef.current.play().catch(console.error);
  }
}, [modalOpen]); */

  useEffect(() => {
 //   console.log(socket,SocketContext)
      if (!socket) return;
      ///if (!pc || !incomingCall) return;

     
      const onCallMade = async(payload: CallMadePayload) => {
      //  console.log(payload, "no se que es estooooooooo");

       
        // console.log(SocketContext.onlineFriends,userContext?.friends,SocketContext.offlineFriends)

        const connectedUser = getFriendById(payload.from);

        if (!connectedUser || !connectedUser.isConnected) {
          console.log("usuario " + payload.from + " no conectado!");
          return;
        }

    const myId = String(userContext?.currentUser?._id);


         // ⚡1) Crear WebRTCClient solo una vez
    const rtc = new WebRTCClient({
      socket,
      myId,
      remoteId: payload?.from,

      onRemoteStream: (stream, kind, label) => {

        console.log(stream,"eaaaaaaaaaaaaaaaaaaaaaaaaa")


        if (kind === "video") {
          if (label.toLowerCase().includes("screen")) {
            if (remoteScreenRef.current) remoteScreenRef.current.srcObject = stream;
          } else {
            if (remoteCamRef.current) remoteCamRef.current.srcObject = stream;
          }
        }

        if (kind === "audio") {
          if (remoteAudioRef.current) remoteAudioRef.current.srcObject = stream;
        }
      },

      onLocalStream: (stream, info) => {
        const store = useCallStore.getState();
        
            if (info.isCamera) {
              store.setCamStream(stream)
            }
        
            if (info.isScreen) {
              store.setScreenStream(stream)
            }
        
            if (info.hasAudio) {
              store.setMicStream(stream)
            }
      },
    });

    rtcClientRef.current = rtc 
    const con =  rtc.createPeerConnection(false);
   // console.log(con,"connnnnnnnnnnnnnnnnnnnnnnnn")
    // ⚡2) Crear PeerConnection una sola vez
   // await  rtcClientRef.current.handleOffer(payload.offer)



    pcRef.current = con
    setPC(con);

        setTargetUser({
          _id: connectedUser._id,
          username: connectedUser.username,
          avatar: connectedUser.avatar,
        });

        setCallState("ringing");
        console.log("Incoming call from:", payload.from);
        setIncomingCall(payload);

         setIsCallModalOpen(true);
        /* const newPC = createPeerConnection(
          payload.from,
          socket,
          String(userContext?.currentUser?._id)
        );
        setPC(newPC); */
      };

      const onEndCall = (payload: any) => {
        console.log("ending call from payload " + payload.from);
        console.log(payload, "asdjadhakjsdhaksjd");
        setIsCallModalOpen(false);

        setTargetUser(null);
        setCallState("idle");
        // console.log("Incoming call from:", payload.from);
        setIncomingCall(null);
      };

      const onCallAnswered = async ({ answer }: CallAnsweredPayload) => {
        console.log("Call answered received!",answer);
        try {
          console.log("peer connection ", rtcClientRef.current,pc,pcRef);
          if(!rtcClientRef.current) return 
          
          
          await rtcClientRef.current.handleAnswer(answer)
          
          console.log("Remote description set successfully!");
          setCallState("inCall");
          //setInCall(true);
        } catch (err) {
          console.error("Error setting remote description:", err);
          endCall(socket, String(targetUser?._id));
        }
      };

      const onIceCandidate = async ({ candidate }: IceCandidatePayload) => {
     

         if(!rtcClientRef.current) return 
          
         console.log(rtcClientRef.current)

        if (candidate) {
          console.log("Adding ICE candidate:", candidate);
          try {
             await rtcClientRef.current._addIceCandidate(candidate)
           // await pc?.addIceCandidate(new RTCIceCandidate(candidate));
            console.log("ICE candidate added successfully");
          } catch (err) {
            console.error("Error adding ICE candidate:", err);
          }
        }
      };

      socket.on("call-made", onCallMade);
      socket.on("call-answered", onCallAnswered);
      socket.on("ice-candidate", onIceCandidate);
      socket.on("end-call", onEndCall);

      return () => {
        socket.off("call-made", onCallMade);
        socket.off("call-answered", onCallAnswered);
        socket.off("ice-candidate", onIceCandidate);
        socket.off("end-call", onEndCall);
      };
    },
    [SocketContext,callState
      /* socket,SocketContext,pcRef.current */
    ]
  );

  return (
    <>
      <CallUI></CallUI>
    </>
  );
};

export default CallController;
