"use client"
import React, { useState, useEffect, useRef } from "react";
import { useSocket } from "@/app/context/SocketContext";
import { useUser } from "@/app/context/UserContext";
import CallUI from "../chat/call/CallModal";
import FriendRequest from "@/lib/database/schemas/friendRequest";
import { useCallStore } from "@/app/store/callStore";


interface SignalingSocket {
  emit: (event: string, payload: any) => void;
  on: (event: string, handler: (...args: any[]) => void) => void;
  off: (event: string, handler: (...args: any[]) => void) =>void;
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


  const {setPC,pc,isCallModalOpen,
    callState,
    setIsCallModalOpen,targetUser,setTargetUser,setIncomingCall,incomingCall,setCallState,endCall} = useCallStore()

  const targetId = targetUser ? targetUser._id : ""
    
   const [modalOpen, setModalOpen] = useState(false);
 
  const SocketContext = useSocket() ;
  const socket: SignalingSocket | null = SocketContext?.socket?.current ?? null;
  const userContext = useUser();

  //local refss
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
 
  //remote refs
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
 

  const localStreamRef = useRef<MediaStream | null>(null);
const remoteStreamRef = useRef<MediaStream | null>(null);

  /* const [incomingCall, setIncomingCall] = useState<CallMadePayload | null>(null);
  const [inCall, setInCall] = useState(false);

  const myId = userContext!.currentUser!._id;
   */
  //const isSender = myId === senderId;
  const [_username,setUsername]= useState(targetUser && targetUser.username)
  const [userId,setUserId] = useState(targetId)
 
    console.log("petes!")


/*   useEffect(() => {
  if (modalOpen && localVideoRef.current && localStreamRef.current) {
    localVideoRef.current.srcObject = localStreamRef.current;
    localVideoRef.current.play().catch(console.error);
  }
}, [modalOpen]); */

  useEffect(() => {
    if (!socket) return;

    const onCallMade = (payload: CallMadePayload) => {
      
      console.log(payload,"no se que es estooooooooo")
      setIsCallModalOpen(true)

      console.log(SocketContext.onlineFriends,userContext?.friends,SocketContext.offlineFriends)

      const connectedUser = SocketContext.onlineFriends.find((f)=>payload.from===f._id)
      if(!connectedUser) {
        console.log("usuario "+payload.from+" no conectado!");
        return
      }
      setTargetUser({
        _id:connectedUser._id,
        username:connectedUser.username,
        avatar :connectedUser.avatar
      })
      setCallState("ringing")
      console.log("Incoming call from:", payload.from);
      setIncomingCall(payload);
    };


    const onEndCall = (payload:any) => {
      
      /* console.log(payload,"asdjadhakjsdhaksjd")
      setIsCallModalOpen(false)

     
      
      setTargetUser(null)
      setCallState("idle")
     // console.log("Incoming call from:", payload.from);
      setIncomingCall(null); */
    };

    const onCallAnswered = async ({ answer }: CallAnsweredPayload) => {
      console.log("peer connection ",pc)
      if(!pc) return null
      console.log("Call answered received!");
      try {
        await pc.setRemoteDescription(new RTCSessionDescription(answer));
        console.log("Remote description set successfully!");
        setCallState("inCall")
        //setInCall(true);
      } catch (err) {
        console.error("Error setting remote description:", err);
      }
    };

    const onIceCandidate = async ({ candidate }: IceCandidatePayload) => {

      if(!pc) return 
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
 /*  socket.on("end-call", onEndCall); */

    return () => {
      socket.off("call-made", onCallMade);
      socket.off("call-answered", onCallAnswered);
      socket.off("ice-candidate", onIceCandidate);
      /* socket.off("end-call", onEndCall); */
    };
  }, [socket]);


  /* const answerCall = async () => {


    console.log("Answer button clicked");
    if (!incomingCall || !socket) {
      console.log("No incoming call or socket not ready");
      return;
    }

    peerConnection.current = createPeerConnection(incomingCall.from);

    try {
      console.log("Setting remote description with offer:", incomingCall.offer);
      await peerConnection.current.setRemoteDescription(new RTCSessionDescription(incomingCall.offer));

      const answer = await peerConnection.current.createAnswer();
      await peerConnection.current.setLocalDescription(answer);
      console.log("Local description (answer) set successfully","targetId",targetId,"fromId",myId);

      socket.emit("answer-call", { to: targetId, fromId: myId, answer });
      console.log("Answer sent!");
      setIncomingCall(null);
      setInCall(true);
    } catch (err) {
      console.error("Error answering call:", err);
    }
  }; */



  return (
    <>

      <CallUI></CallUI>
    </>
  );
};


export default CallController;
