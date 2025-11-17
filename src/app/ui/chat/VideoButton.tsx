
"use client"
import React from "react";


const VideoButton = ({
  recordingVideo,
  setVideoStream,
  mediaRecorderRef,
  setVideoPreviewURL,
  videoRef,
  setRecordingVideo,
}: {
  recordingVideo: boolean;
  setVideoStream: React.Dispatch<React.SetStateAction<MediaStream | null>>;
  mediaRecorderRef: React.MutableRefObject<MediaRecorder | null>;
  setVideoPreviewURL: (v: string | null) => void;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  setRecordingVideo: (b: boolean) => void;
}) => {
  const toggleVideoRecording = async () => {

    if (!recordingVideo) {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setVideoStream(stream);
      
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        setVideoPreviewURL(url);
        stream.getTracks().forEach((t) => t.stop());
        setVideoStream(null);
      };

    /*   if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      } */

if (videoRef.current) {
  videoRef.current.srcObject = stream;
  videoRef.current.muted = true;        // Necesario para autoplay
  videoRef.current.playsInline = true;  // Necesario en móviles

  // Espera a que el video cargue la metadata
  videoRef.current.onloadedmetadata = () => {
    videoRef.current?.play().catch(() => {});
  };
}
      recorder.start();
      setRecordingVideo(true);
    } else {
      mediaRecorderRef.current?.stop();
      setRecordingVideo(false);
    }
  };

  return (
    <button
      onClick={toggleVideoRecording}
      className={`p-2 rounded-full ${recordingVideo ? "bg-red-500 text-white" : "hover:bg-gray-100"} active:bg-gray-200 transition`}
      title="Record Video"
    >
      🎥
    </button>
  );
};




export default  VideoButton