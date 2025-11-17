import { useEffect } from "react";
import { useCallStore } from "@/app/store/callStore";

export default function RemoteVoiceDetector() {
  const { remoteStream, setRemoteSpeaking } = useCallStore();

  useEffect(() => {
    if (!remoteStream) return; // no hay stream remoto todavía

    const audioContext = new AudioContext();
    const source = audioContext.createMediaStreamSource(remoteStream);
    const analyser = audioContext.createAnalyser();
    source.connect(analyser);

    analyser.fftSize = 512;
    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    const detectRemoteVoice = () => {
      analyser.getByteFrequencyData(dataArray);
      const sum = dataArray.reduce((a, b) => a + b, 0);
      const avg = sum / dataArray.length;

      const isSpeaking = avg > 10; // umbral ajustable
      setRemoteSpeaking(isSpeaking);

      requestAnimationFrame(detectRemoteVoice);
    };

    detectRemoteVoice();

    return () => {
      audioContext.close(); // limpiar cuando el componente se desmonte
    };
  }, [remoteStream]);

  return null; // este componente solo hace detección, no renderiza nada
}
