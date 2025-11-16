"use client"
import React from "react";

const AudioButton = ({
  recordingAudio,
  mediaRecorderRef,
  audioChunksRef,
  setAudioPreviewURL,
  setRecordingAudio,
}: any) => {
  const toggleAudioRecording = async () => {
    if (!recordingAudio) {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => audioChunksRef.current.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setAudioPreviewURL(url);
        stream.getTracks().forEach((t: any) => t.stop());
      };
      recorder.start();
      setRecordingAudio(true);
    } else {
      mediaRecorderRef.current?.stop();
      setRecordingAudio(false);
    }
  };

  return (
    <button
      onClick={toggleAudioRecording}
      className={`p-2 rounded-full ${recordingAudio ? "bg-red-500 text-white" : "hover:bg-gray-100"} active:bg-gray-200 transition`}
      title="Record Audio"
    >
      🎙️
    </button>
  );
};



export default AudioButton