"use client";
import React, { useState, useEffect, useRef } from "react";
import { useSocket } from "@/app/context/SocketContext";
import { useUser } from "@/app/context/UserContext";
import CallUI from "../chat/call/CallModal";
import FriendRequest from "@/lib/database/schemas/friendRequest";
import { useCallStore } from "@/app/store/callStore";
import { useUserStore } from "@/app/store/userStore";
import { useFriendsStore } from "@/app/store/friendsStore";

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
    isCallModalOpen,
    callState,
    setIsCallModalOpen,
    targetUser,
    setTargetUser,
    setIncomingCall,
    incomingCall,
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
    console.log(socket,SocketContext)
      if (!socket) return;
      ///if (!pc || !incomingCall) return;

     
      const onCallMade = (payload: CallMadePayload) => {
        console.log(payload, "no se que es estooooooooo");

       
        // console.log(SocketContext.onlineFriends,userContext?.friends,SocketContext.offlineFriends)

        const connectedUser = getFriendById(payload.from);

        if (!connectedUser || !connectedUser.isConnected) {
          console.log("usuario " + payload.from + " no conectado!");
          return;
        }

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
        console.log("Call answered received!");
        try {
          console.log("peer connection ", pc);
          console.log(pcRef.current, "asdajksdhaksjdasdd");
          const connection = pcRef.current;
          if (!connection) {
            console.error("PC is null in call-answered");
            throw new Error("apcc es nullllll");
          }
          await connection.setRemoteDescription(
            new RTCSessionDescription(answer)
          );
          console.log("Remote description set successfully!");
          setCallState("inCall");
          //setInCall(true);
        } catch (err) {
          console.error("Error setting remote description:", err);
          endCall(socket, String(targetUser?._id));
        }
      };

      const onIceCandidate = async ({ candidate }: IceCandidatePayload) => {
        if (!pc) return;

        if (candidate) {
          console.log("Adding ICE candidate:", candidate);
          try {
            await pc?.addIceCandidate(new RTCIceCandidate(candidate));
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
