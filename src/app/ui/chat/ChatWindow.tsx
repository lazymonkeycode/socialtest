"use client";

import React, {
  useState,
  useRef,
  useEffect,
  ChangeEvent,
  Dispatch,
} from "react";

import VideoButton from "./VideoButton";
import AudioButton from "./audioButton";
import SendButton from "./SendButton";
import MessageItem from "./MessageItem";
import { useRoomStore } from "@/app/store/roomStore";
import CallConfigModal from "./CallConfigModal";
import CallButton from "./call/CallButton";
import AttachmentPreview from "./preview/AttachmentPreview";
import VideoPreview from "./preview/VideoPreview";
import EmojiesButton from "./buttons/EmojiesButton";
import MessageInput from "./MessageInput";
import ChatHeader from "./ChatHeader";
import { format, isToday, isYesterday } from "date-fns";
import { es } from "date-fns/locale";
import { useCallStore } from "@/app/store/callStore";

export default function ChatRoom({
  handleCloseChat,
  friend,
  room: _room,
}: {
  handleCloseChat: Dispatch<any>;
  friend: any;
  room: any;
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

  const { getRoom, addMessageToRoom, rooms } = useRoomStore();

  const room = getRoom(_room._id);
  //console.log(room);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  //console.log(room)
  const {setTargetUser}= useCallStore()
  const [messages, setMessages] = useState<any[]>(_room.messages);

  useEffect(() => {
      
    
    console.log(rooms, "rooms en el state room");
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
      setAttachments((prev) => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  function formatDay(date: Date) {
    if (isToday(date)) return "hoy";
    if (isYesterday(date)) return "ayer";

    return format(date, "dd MMM yyyy", { locale: es });
  }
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

  //const  fecha =formatDay(room.messages[0].createdAt)

  let _fechaUpdatable = new Date(room.messages[0].createdAt);
  const DateSparation = (fecha: Date) => {
    return <div className="text-center">{formatDay(fecha)}</div>;
  };

  return (
    <div className="flex flex-col   w-[350px] max-w-sm mx-auto bg-white shadow-lg rounded-xl border border-gray-200 relative">
      {/* Header */}
      <ChatHeader
        friend={friend}
        setCallPopupOpen={setCallPopupOpen}
        handleCloseChat={handleCloseChat}
      ></ChatHeader>
      {/* Chat body */}
      <div
        className="bg-gray-50 p-4 overflow-y-auto space-y-4 h-[400px]"
        style={{ maxHeight: "300px" }}
      >
        {DateSparation(_fechaUpdatable)}
        {room && room.messages ? (
          room.messages.map((msg: any) => {
            if (!msg._id) console.log(msg, "despde item");
            //console.log(msg.createdAt)
            const fechaMessage = new Date(msg.createdAt);
            const message = <MessageItem key={msg._id} msg={msg}></MessageItem>;

            // console.log(new Date(_fechaUpdatable)<new Date(fechaMessage),_fechaUpdatable,fechaMessage)
            const day1 = new Date(
              fechaMessage.getFullYear(),
              fechaMessage.getMonth(),
              fechaMessage.getDate()
            );
            const day2 = new Date(
              _fechaUpdatable.getFullYear(),
              _fechaUpdatable.getMonth(),
              _fechaUpdatable.getDate()
            );

            if (day1 > day2) {
              _fechaUpdatable = fechaMessage;

              return (
               
                <div key={msg._id}>
                   {DateSparation(_fechaUpdatable)}
                  {message}
                </div>
                 
               
              );
            }
            return message;
          })
        ) : (
          <></>
        )}

        {/* 📹 Preview mientras graba */}
        {recordingVideo && (
          <div className="absolute bottom-24 right-4 bg-black rounded-lg overflow-hidden border border-gray-700 shadow-lg">
            <video
              ref={videoRef}
              width={180}
              height={130}
              className="object-cover"
              autoPlay
              muted
              playsInline
            />
            <div className="absolute bottom-1 right-2 text-red-500 text-xs animate-pulse">
              ● REC
            </div>
          </div>
        )}

        <VideoPreview
          audioPreviewURL={audioPreviewURL}
          videoPreviewURL={videoPreviewURL}
          cancelPreview={cancelPreview}
        ></VideoPreview>

        {/* Vista previa de archivos */}
        <AttachmentPreview
          attachments={attachments}
          removeAttachment={removeAttachment}
        ></AttachmentPreview>

        <div ref={messagesEndRef}></div>
      </div>

      {/* Input and buttons */}
      <div className="border-t border-gray-200 bg-white px-3 py-2 flex flex-col gap-1 relative">
        {/* Text input + send */}
        <div className="flex items-center relative">
          <MessageInput
            message={message}
            setMessage={setMessage}
          ></MessageInput>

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

          <AttachmentsButton
            handleFileSelect={handleFileSelect}
          ></AttachmentsButton>

          <EmojiesButton
            setMessage={setMessage}
            showEmojiPicker={showEmojiPicker}
            setShowEmojiPicker={setShowEmojiPicker}
          ></EmojiesButton>
        </div>
      </div>

      <CallConfigModal
        setCallPopupOpen={setCallOptions}
        callPopupOpen={callPopupOpen}
        toggleOption={toggleOption}
        callOptions={callOptions}
      ></CallConfigModal>
    </div>
  );
}

// ---------------------
// BOTONES AUXILIARES
// ---------------------

const AttachmentsButton = ({
  handleFileSelect,
}: {
  handleFileSelect: (e: ChangeEvent<HTMLInputElement>) => void;
}) => {
  return (
    <label className="cursor-pointer p-2 text-xl" title="Subir archivo">
      📎
      <input
        type="file"
        className="hidden"
        multiple
        onChange={handleFileSelect}
      />
    </label>
  );
};

/*  */
