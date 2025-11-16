"use client";

import React, { useState, useRef, useEffect, ChangeEvent, Dispatch } from "react";
import { useSocket } from "@/app/context/SocketContext";

import Picker from "@emoji-mart/react";
import data from "@emoji-mart/data";
import VideoButton from "./VideoButton";
import AudioButton from "./audioButton";
import SendButton from "./SendButton";
import MessageItem from "./MessageItem";
import { getRoomMessages } from "@/app/actions/messages";
import { useUserStore } from "@/app/store/userStore";
import { useRoomStore } from "@/app/store/roomStore";
interface Message {
  id: number;
  type: "text" | "image" | "video" | "audio" | "file";

  user: {
    id: number;
    name: string;
    avatar: string;
  };
  text: string;
  timestamp: Date;
}
/* 
type ChatMessage = {
  _id: string;
  type: "text" | "image" | "video" | "audio" | "file";
  text?: string;
  file?: Blob | File;
  from: {
    id: string;
    username: string;
    avatar: string;
  };
  
}; */


export default function ChatInput({
  handleCloseChat,
  friend,
  room:_room
}: {
  handleCloseChat: Dispatch<any>;
  friend: any;
  room:any
}) {


    
  const [message, setMessage] = useState<string>("");
  const [showEmojiPicker, setShowEmojiPicker] = useState<boolean>(false);
  const [attachments, setAttachments] = useState<File[]>([]);

  const [callPopupOpen, setCallPopupOpen] = useState(false);
  const [callOptions, setCallOptions] = useState({ video: true, audio: true });

  // Audio
  const [recordingAudio, setRecordingAudio] = useState<boolean>(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const [audioPreviewURL, setAudioPreviewURL] = useState<string | null>(null);

  // Video
  const [recordingVideo, setRecordingVideo] = useState<boolean>(false);
  const [videoStream, setVideoStream] = useState<MediaStream | null>(null);
  const [videoPreviewURL, setVideoPreviewURL] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const { getRoom,addMessageToRoom,rooms } = useRoomStore();

  const room = getRoom(_room._id)
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  //console.log(room)

  const [messages, setMessages] = useState<any[]>(_room.messages);

  useEffect(() => {


    console.log(rooms,"rooms en el state room")
   /*  async function fetchRoomMessages() {
      
     const response = await getRoomMessages(room._id)
     if(!response || !response.data) return
      console.log(response.data.messages)
      setMessages([...messages,response?.data.messages])
    }

    fetchRoomMessages() */
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [rooms]);

  // ===== Adjuntos =====
  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setAttachments((prev) => [...prev, ...Array.from(e.target.files)]);
    }
  };
  const removeAttachment = (index: number) =>
    setAttachments((prev) => prev.filter((_, i) => i !== index));

  // ===== Cancelar audio/video =====
  const cancelPreview = () => {
    setVideoPreviewURL(null);
    setAudioPreviewURL(null);
  };

  function toggleOption(opt: "video" | "audio") {
    setCallOptions((prev) => ({ ...prev, [opt]: !prev[opt] }));
  }

  return (
    <div className="flex flex-col   w-[350px] max-w-sm mx-auto bg-white shadow-lg rounded-xl border border-gray-200 relative">
      {/* Header */}
      <div className="flex items-center justify-between bg-blue-600 text-white px-4 py-3">
        <div className="flex items-center gap-3">
          <img
            src={friend.avatar}
            alt="User Avatar"
            className="w-10 h-10 rounded-full"
          />
          <div className="flex flex-col leading-tight">
            <span className="font-semibold text-sm">{friend.username} </span>
            <span className="text-[11px] text-blue-200">{friend.isConnected ? "online" : "offline"} </span>
          </div>
        </div>

        <div className="flex gap-2">
          {/* Call button */}
          <CallButton setCallPopupOpen={setCallPopupOpen}></CallButton>

          {/* Close chat button */}
          <button
            onClick={() => handleCloseChat(friend._id)}
            aria-label="Close Chat"
            className=" rounded-md text-sm flex items-center gap-1"
          >
            x
          </button>
        </div>
      </div>

      {/* Chat body */}
      <div
        className="bg-gray-50 p-4 overflow-y-auto space-y-4 h-[400px]"
        style={{ maxHeight: "300px" }}
      >

        { room && room.messages ?  room.messages.map((msg:any) =>{
          if(!msg._id)  console.log(msg,"despde item")
          return (<MessageItem key={msg._id} msg={msg}></MessageItem>)
        } ):<></>}

        {/* 📹 Preview mientras graba */}
        {recordingVideo && (
          <div className="absolute bottom-24 right-4 bg-black rounded-lg overflow-hidden border border-gray-700 shadow-lg">
            <video ref={videoRef} width={180} height={130} className="object-cover" muted />
            <div className="absolute bottom-1 right-2 text-red-500 text-xs animate-pulse">
              ● REC
            </div>
          </div>
        )}

        {(videoPreviewURL || audioPreviewURL) && (
          <div className="self-end bg-gray-100 border border-amber-50 rounded-lg p-2 max-w-[80%] ml-auto text-sm">
            {videoPreviewURL && <video controls src={videoPreviewURL} className="rounded-lg w-full" />}
            {audioPreviewURL && <audio controls src={audioPreviewURL} className="w-full" />}
            <div className="flex justify-end mt-1">
              <button onClick={cancelPreview} className="text-xs text-red-500 hover:underline">
                Cancelar
              </button>
            </div>
          </div>
        )}

        {/* Vista previa de archivos */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {attachments.map((file, i) => (
              <div
                key={i}
                className="relative bg-gray-100 p-2 rounded-lg border flex flex-col items-center text-xs"
              >
                {file.type.startsWith("image") && (
                  <img src={URL.createObjectURL(file)} alt="preview" className="w-16 h-16 object-cover rounded" />
                )}
                <span className="truncate max-w-[80px]">{file.name}</span>
                <button
                  onClick={() => removeAttachment(i)}
                  className="absolute top-1 right-1 text-red-500 text-xs"
                >
                  ✖
                </button>
              </div>
            ))}
          </div>
        )}

        <div ref={messagesEndRef}></div>
      </div>

      {/* Input and buttons */}
      <div className="border-t border-gray-200 bg-white px-3 py-2 flex flex-col gap-1 relative">
        {/* Text input + send */}
        <div className="flex items-center relative">
          <input
            type="text"
            placeholder="Send a message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="flex-1 text-sm px-3 py-2 rounded-full border border-gray-300 outline-none focus:border-blue-400"
          />
          <SendButton
            message={message}
            setMessage={setMessage}
            setMessages={setMessages}
            setAudioPreviewURL={setAudioPreviewURL}
            setVideoPreviewURL={setVideoPreviewURL}
            audioPreviewURL={audioPreviewURL}
            videoPreviewURL={videoPreviewURL}
            receiverId={friend._id}
            roomId={room._id}
            friend={friend}
            
          />
        </div>

        {/* Action buttons */}
        <div className="flex justify-end gap-3 text-gray-500 relative">
          <VideoButton
            videoRef={videoRef}
            recordingVideo={recordingVideo}
            setVideoStream={setVideoStream}
            mediaRecorderRef={mediaRecorderRef}
            setVideoPreviewURL={setVideoPreviewURL}
            setRecordingVideo={setRecordingVideo}
          />
          <AudioButton
            recordingAudio={recordingAudio}
            mediaRecorderRef={mediaRecorderRef}
            audioChunksRef={audioChunksRef}
            setAudioPreviewURL={setAudioPreviewURL}
            setRecordingAudio={setRecordingAudio}
          />

          <AttachmentsButton handleFileSelect={handleFileSelect}></AttachmentsButton>

          <div className="relative">
            <button
              aria-label="Emoji Picker"
              className="p-2 rounded-full hover:bg-gray-100 active:bg-gray-200 transition"
              title="Emoji Picker"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            >
              😊
            </button>

            {showEmojiPicker && (
              <div className="absolute bottom-12 right-0 z-50">
                <Picker data={data} onEmojiSelect={(emoji: any) => setMessage((m) => m + emoji.native)} />
              </div>
            )}
          </div>
        </div>
      </div>

      {callPopupOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-80 max-w-full">
            <h2 className="text-lg font-semibold mb-4">Start a Call</h2>
            <form className="flex flex-col gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={callOptions.video}
                  onChange={() => toggleOption("video")}
                />
                Enable Video
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={callOptions.audio}
                  onChange={() => toggleOption("audio")}
                />
                Enable Audio
              </label>

              <div className="flex justify-end gap-2 mt-6">
                <button
                  type="button"
                  onClick={() => setCallPopupOpen(false)}
                  className="px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  onClick={(e) => {
                    e.preventDefault();
                    alert(`Starting call with Video: ${callOptions.video}, Audio: ${callOptions.audio}`);
                    setCallPopupOpen(false);
                  }}
                  className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700"
                >
                  Start Call
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


// ---------------------
// BOTONES AUXILIARES
// ---------------------




const AttachmentsButton = ({handleFileSelect}: {handleFileSelect: (e: ChangeEvent<HTMLInputElement>) => void}) => {


  return ( <label className="cursor-pointer p-2 text-xl" title="Subir archivo">
          📎
          <input type="file" className="hidden" multiple onChange={handleFileSelect} />
        </label>)
}



interface CallButtonProps {
  setCallPopupOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

/* interface CallMadePayload {
  from: string;
  offer: RTCSessionDescriptionInit;
}

interface CallAnsweredPayload {
  from: string;
  answer: RTCSessionDescriptionInit;
}

interface IceCandidatePayload {
  candidate: RTCIceCandidateInit | null;
} */

interface SignalingSocket {
  id?: string;
  emit: (event: string, payload: any) => void;
  on: (event: string, handler: (...args: any[]) => void) => void;
  off: (event: string, handler: (...args: any[]) => void) => void;
  // allow other properties that might exist on the socket object
  [key: string]: any;
}

interface SocketContextValue {
  socket?: React.MutableRefObject<SignalingSocket | null> | null;
}

const CallButton = ({ setCallPopupOpen }: CallButtonProps) => {
  const SocketContext = useSocket() as SocketContextValue | null;
  const socket: SignalingSocket | null = SocketContext?.socket?.current ?? null;

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const peerConnection = useRef<RTCPeerConnection | null>(null);
  const [myId, setMyId] = useState<string>("");
  const [targetId, setTargetId] = useState<string>("");

  useEffect(() => {
    if (!socket) return;

    const onCallMade = async ({ from, offer }: CallMadePayload) => {
      peerConnection.current = createPeerConnection(from);

      if (!peerConnection.current) return;
      await peerConnection.current.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await peerConnection.current.createAnswer();
      await peerConnection.current.setLocalDescription(answer);

      socket.emit("answer-call", { to: from, answer });
    };

    const onCallAnswered = async ({ from, answer }: CallAnsweredPayload) => {
      await peerConnection.current?.setRemoteDescription(new RTCSessionDescription(answer));
    };

    const onIceCandidate = async ({ candidate }: IceCandidatePayload) => {
      if (candidate) await peerConnection.current?.addIceCandidate(new RTCIceCandidate(candidate));
    };

    socket.on("call-made", onCallMade);
    socket.on("call-answered", onCallAnswered);
    socket.on("ice-candidate", onIceCandidate);

    return () => {
      socket.off("call-made", onCallMade);
      socket.off("call-answered", onCallAnswered);
      socket.off("ice-candidate", onIceCandidate);
    };
  }, [socket]);

  const createPeerConnection = (remoteId: string): RTCPeerConnection => {
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    });

    pc.onicecandidate = (event: RTCPeerConnectionIceEvent) => {
      if (event.candidate) {
        socket?.emit("ice-candidate", { to: remoteId, candidate: event.candidate });
      }
    };

    pc.ontrack = (event: RTCTrackEvent) => {
      if (remoteVideoRef.current) remoteVideoRef.current.srcObject = event.streams[0];
    };

    return pc;
  };

  const startCall = async (): Promise<void> => {
    if (!socket) {
      console.warn("Socket not available, cannot start call");
      return;
    }

    peerConnection.current = createPeerConnection(targetId);

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
    stream.getTracks().forEach((track) => peerConnection.current!.addTrack(track, stream));
    if (localVideoRef.current) localVideoRef.current.srcObject = stream;

    const offer = await peerConnection.current.createOffer();
    await peerConnection.current.setLocalDescription(offer);

    socket.emit("call-user", { to: targetId, offer });
  };

  return (
    <button
      onClick={async () => await startCall()}
      aria-label="Start Call"
      className="bg-blue-500 hover:bg-blue-700 rounded-md px-3 py-1 text-sm flex items-center gap-1"
    >
      📞 Call
    </button>
  );
};