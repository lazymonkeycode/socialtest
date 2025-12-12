import { create } from "zustand";
import React from "react";
import { Socket } from "socket.io-client";
import WebRTCClient from "@/lib/webrtc2";
// ============================
// TYPES
// ============================
// Transceivers
interface Transceivers {
  micTransceiver: RTCRtpTransceiver | null;
  camVideoTransceiver: RTCRtpTransceiver | null;
  screenVideoTransceiver: RTCRtpTransceiver | null;
}
interface MediaDevicesConfig {
  audio: MediaTrackConstraints;
  video: MediaTrackConstraints;
  screen: DisplayMediaStreamOptions["video"];
}

export const resolutionPresets: Record<
  VideoResolutionPreset,
  { width: number; height: number }
> = {
  "360p": { width: 640, height: 360 },
  "480p": { width: 854, height: 480 },
  "720p": { width: 1280, height: 720 },
  "1080p": { width: 1920, height: 1080 },
  "4k": { width: 3840, height: 2160 },
};
export type VideoResolutionPreset =
  | "360p"
  | "480p"
  | "720p"
  | "1080p"
  | "4k";
interface CallMadePayload {
  from: string;
  offer: RTCSessionDescriptionInit;
}
export interface VideoConstraints {
  width?: number;
  height?: number;
  frameRate?: number;
  facingMode?: "user" | "environment";
  preset?: VideoResolutionPreset;
}

export interface AudioConstraints {
  echoCancellation?: boolean;
  autoGainControl?: boolean;
  noiseSuppression?: boolean;
  sampleRate?: number;
  channelCount?: number;
}
interface CallStore extends Transceivers {


    videoConstraints: VideoConstraints;
  audioConstraints: AudioConstraints;

  // setters
  setVideoConstraints: (c: VideoConstraints) => void;
  setAudioConstraints: (c: AudioConstraints) => void;

   // Transceivers


 // Config
  config: MediaDevicesConfig;

  
    // Actions
 toggleMic: () => Promise<void>;
  toggleCam: () => Promise<void>;
  toggleScreen: () => Promise<void>; 
  camStream: MediaStream | null;
  setCamStream: (s: MediaStream) => void;

  micStream: MediaStream | null;
  setMicStream: (s: MediaStream) => void;

  screenStream: MediaStream | null;
  setScreenStream: (s: MediaStream) => void;

  createPeerConnection: (
    remoteId: string,
    socket: Socket,
    myId: string
  ) => RTCPeerConnection | null;
  // Modal
  isCallModalOpen: boolean;
  setIsCallModalOpen: (value: boolean) => void;
  setRemoteSpeaking: (speaking: boolean) => void;
  remoteSpeaking: boolean;

   rtcClientRef: React.RefObject<WebRTCClient | null>;
  // DOM refs

  localScreenRef: React.RefObject<HTMLVideoElement | null>;
  setLocalScreenRef: (s: MediaStream) => void;
  localCamRef: React.RefObject<HTMLVideoElement | null>;
  setLocalCamRef: (s: MediaStream) => void;
  localAudioRef: React.RefObject<HTMLAudioElement | null>;
  setLocalAudioRef: (s: MediaStream) => void;

  remoteScreenRef: React.RefObject<HTMLVideoElement | null>;

  remoteCamRef: React.RefObject<HTMLVideoElement | null>;
  remoteAudioRef: React.RefObject<HTMLAudioElement | null>;

  overlayCanvas: HTMLCanvasElement | null;
  setOverlayCanvas: (c: HTMLCanvasElement | null) => void;

  // Media
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  //screenStream: MediaStream | null;

  processedCamStream: MediaStream | null;
  setProcessedCamStream: (s: MediaStream | null) => void;

  // WebRTC
  pcRef: React.MutableRefObject<RTCPeerConnection | null>;
  pc: RTCPeerConnection | null;
  setPC: (pc: RTCPeerConnection | null) => void;

  // Call state
  callState: "idle" | "calling" | "ringing" | "inCall" | "ended";
  setCallState: (s: CallStore["callState"]) => void;

  // toggles
  micEnabled: boolean;
  camEnabled: boolean;
  screenEnabled: boolean;

  

  speaking: boolean;
  volume: number;
  setVolume: (v: number) => void;

  endCall: (socket: Socket|null, targetId: string) => void;
  setRemoteStream: (e: MediaStream) => void;
  // flags
  shareCamera: boolean;
  shareMic: boolean;
  shareScreen: boolean;

  setShareCamera: (v: boolean) => void;
  setShareMic: (v: boolean) => void;
  setShareScreen: (v: boolean) => void;

  // call routing
  inCall: boolean;
  incomingCall: CallMadePayload | null;

  setInCall: (v: boolean) => void;
  setIncomingCall: (v: CallMadePayload | null) => void;

  targetId: string;
  setTargetId: (id: string) => void;

  targetUser: {
    _id: string;
    avatar: string;
    username: string;
    email: string;
    isConnected: boolean;
  } | null;

  setTargetUser: (user: any) => void;

  // ---- Media actions ----
  startLocalMedia: () => Promise<void>;
  stopLocalMedia: () => void;

  startScreenShare: () => Promise<void>;
  stopScreenShare: () => void;

  // ---- Call actions ----
  /*  startCall: (socket: any, myId: string) => Promise<void>;
  answerCall: (socket: any, incomingData: any, myId: string) => Promise<void>; */
}

// =======================================================
// 🔥 ZUSTAND STORE
// =======================================================
export const useCallStore = create<CallStore>((set, get) => ({
  
  /**!SECTION
   * call store
   */
 setVideoConstraints: (c) =>
  set((state) => {
    let updated = { ...state.videoConstraints, ...c };

    if (c.preset) {
      const r = resolutionPresets[c.preset];
      updated.width = r.width;
      updated.height = r.height;
    }

    return { videoConstraints: updated };
  }),
  setAudioConstraints: (c) =>
    set((state) => ({
      audioConstraints: { ...state.audioConstraints, ...c },
    })),
    videoConstraints: {
    width: 1280,
    height: 720,
    frameRate: 30,
    facingMode: "user",
  },

  audioConstraints: {
    echoCancellation: true,
    noiseSuppression: true,
    autoGainControl: true,
  },

   // Default constraints (tipado)
  config: {
    audio: {
      noiseSuppression: true,
      echoCancellation: true,
      autoGainControl: false,
      sampleRate: 48000,
    },
    video: {
      width: { ideal: 1280 },
      height: { ideal: 720 },
      frameRate: { ideal: 30 },
    },
    screen: {
      width: { ideal: 1920 },
      height: { ideal: 1080 },
      frameRate: 30,
      cursor: "always",
    },
  },


    toggleMic: async () => {
    const state = get();
    const pc = state.pc;
    
    console.log(pc,"n queasdjashdkjasd")
    if (!pc) return;
     console.log("no existe pcccccccccccc!",pc) 
    
     // Apagar el micrófono
    if (state.micEnabled && state.micStream) {
      state.micStream.getTracks().forEach((t) => t.stop());
      state.micTransceiver?.sender.replaceTrack(null);

      set({ micEnabled: false, micStream: null });
      return;
    }

    // Encender micrófono
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: state.config.audio,
      video: false,
    });
    const track = stream.getAudioTracks()[0];

    if (state && state.micTransceiver) {
      await state?.micTransceiver.sender.replaceTrack(track);
    } else {
      const trans = pc.addTransceiver(track, { direction: "sendrecv" });
      set({ micTransceiver: trans });
    }

    set({ micEnabled: true, micStream: stream });
  },

  // =====================================
  // 📷 CAMERA
  // =====================================
  toggleCam: async () => {
    const state = get();
    const pc = state.pc;
    if (!pc) return;
    
    const client = state.rtcClientRef.current

    if(!client) return 


    const camTranseiver = client.getCamTranseriver()

    
    // Apagar cámara
    if (state.camEnabled && state.camStream) {
      console.log("disabling cam")
      state.camStream.getTracks().forEach((t) => t.stop());
    //await  state.camVideoTransceiver?.sender.replaceTrack(null);
      await camTranseiver?.sender.replaceTrack(null)

      set({ camEnabled: false, camStream: null });
      return;
    }

    console.log("enabling campp ")
    // Encender cámara
    const stream = await navigator.mediaDevices.getUserMedia({
      video: state.config.video,
      audio: false,
    });
    const track = stream.getVideoTracks()[0];

    if (state.camVideoTransceiver) {
   //   await state.camVideoTransceiver.sender.replaceTrack(track);
      await camTranseiver?.sender.replaceTrack(track)


      try { if (camTranseiver) {
  camTranseiver.direction = "sendrecv";
}
 } catch(e){ /* algunos browsers no permiten */ }

    } else {
      const trans = pc.addTransceiver(track, { direction: "sendrecv" });
      set({ camVideoTransceiver: trans });
    }

    console.log(camTranseiver)

    set({ camEnabled: true, camStream: stream });
  },

  // =====================================
  // 🖥 SCREEN SHARE
  // =====================================
  toggleScreen: async () => {
    const state = get();
    const pc = state.pc;
    if (!pc) return;

    const client = state.rtcClientRef.current

    const screenTranseiver = await client?.getScreenTranseriver()
    console.log(screenTranseiver)
    // Apagar pantalla
    if (state.screenEnabled && state.screenStream) {
      state.screenStream.getTracks().forEach((t) => t.stop());
    
      await screenTranseiver?.sender.replaceTrack(null)
      //  state.screenVideoTransceiver?.sender.replaceTrack(null);
      
      set({ screenEnabled: false, screenStream: null });
      return;
    }
    
    // Encender pantalla
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: state.config.screen,
      audio: false,
    });
    
    const track = stream.getVideoTracks()[0];
    
    if (state.screenVideoTransceiver) {
      //await state.screenVideoTransceiver.sender.replaceTrack(track);
      await  screenTranseiver?.sender.replaceTrack(track)
      try { if (screenTranseiver) {
  screenTranseiver.direction = "sendrecv";
}
 } catch(e){ /* algunos browsers no permiten */ }
    } else {
      const trans = pc.addTransceiver(track, { direction: "sendrecv" });
      set({ screenVideoTransceiver: trans });
    }
    
    console.log(screenTranseiver)

    set({ screenEnabled: true, screenStream: stream });
  }, 
    // Transceivers
  micTransceiver: null,
  camVideoTransceiver: null,
  screenVideoTransceiver: null,
  
  
  
  
  
  camStream: null,
  setCamStream: (stream: MediaStream | null) => {
    
    set({ camStream: stream });

    // intento inmediato de asignar al video local (cubrir race condition)
    try {
      const ref = get().localCamRef;
      // ref puede ser createRef() — comprobamos current
      if (ref && ref.current) {
        console.log(
          "[store] asignando srcObject al localScreenRef desde setScreenStream:",
          stream
        );
        ref.current.srcObject = stream;
      } else {
        console.log(
          "[store] setScreenStream: no hay localScreenRef.current todavía",
          !!ref?.current
        );
      }
    } catch (e) {
      console.warn("[store] error al asignar srcObject en setScreenStream", e);
    }
  },
  //setScreenStream: (s) => set({ screenStream: s }),
  screenStream: null,
  setScreenStream: (stream: MediaStream | null) => {
    // guarda en el store
    set({ screenStream: stream });

    // intento inmediato de asignar al video local (cubrir race condition)
    try {
      const ref = get().localScreenRef;
      // ref puede ser createRef() — comprobamos current
      if (ref && ref.current) {
        console.log(
          "[store] asignando srcObject al localScreenRef desde setScreenStream:",
          stream
        );
        ref.current.srcObject = stream;
      } else {
        console.log(
          "[store] setScreenStream: no hay localScreenRef.current todavía",
          !!ref?.current
        );
      }
    } catch (e) {
      console.warn("[store] error al asignar srcObject en setScreenStream", e);
    }
  },

  micStream: null,
  setMicStream: (stream: MediaStream | null) => {
    // guarda en el store
    set({ micStream: stream });

    // intento inmediato de asignar al video local (cubrir race condition)
    try {
      const ref = get().localAudioRef;
      // ref puede ser createRef() — comprobamos current
      if (ref && ref.current) {
        console.log(
          "[store] asignando srcObject al localScreenRef desde setScreenStream:",
          stream
        );
        ref.current.srcObject = stream;
      } else {
        console.log(
          "[store] setScreenStream: no hay localScreenRef.current todavía",
          !!ref?.current
        );
      }
    } catch (e) {
      console.warn("[store] error al asignar srcObject en setScreenStream", e);
    }
  },
  setRemoteSpeaking: (speaking: boolean) => set({ remoteSpeaking: speaking }),
  remoteSpeaking: false,
  // =========================================
  // BASE FLAGS
  // =========================================
  micEnabled: false,
  camEnabled: false,
  screenEnabled: false,

  volume: 1,
  speaking: false,
/* 
  toggleMic: () => {
    const state = get().micEnabled;
    const stream = get().localStream;

    stream?.getAudioTracks().forEach((t) => {
      t.enabled = !state;
    });

    set({ micEnabled: !state });
  },

  toggleCam: () => {
    const state = get().camEnabled;
    const stream = get().localStream;

    stream?.getVideoTracks().forEach((t) => {
      t.enabled = !state;
    });

    set({ camEnabled: !state });
  },

  toggleScreen: () => {
    const state = get().screenEnabled;

    if (state) {
      get().stopScreenShare();
    } else {
      get().startScreenShare();
    }

    set({ screenEnabled: !state });
  },
 */
  setVolume: (v) => {
    const remoteAudio = get().remoteAudioRef.current;
    if (remoteAudio) remoteAudio.volume = v;
    set({ volume: v });
  },

  endCall: (socket, targetId) => {
    const pc = get().pc;
    const local = get().localStream;
    const remote = get().remoteStream;
    const screen = get().screenStream;

    pc?.close();

    local?.getTracks().forEach((t) => t.stop());
    remote?.getTracks().forEach((t) => t.stop());
    screen?.getTracks().forEach((t) => t.stop());

    set({
      pc: null,
      localStream: null,
      remoteStream: null,
      screenStream: null,
      callState: "ended",
      inCall: false,
      isCallModalOpen: false,
    });

    if(!socket) return
    socket.emit("end-call", { to: targetId });
  },

  // =========================================
  // DOM refs correctos (sin el | null en tipo)
  // =========================================
  localScreenRef: React.createRef<HTMLVideoElement>(),
  setLocalScreenRef: (s) =>
    set((state) => {
      if (state.localScreenRef.current) {
        state.localScreenRef.current.srcObject = s;
      }
      return {};
    }),
    rtcClientRef: React.createRef<WebRTCClient>(),
  localCamRef: React.createRef<HTMLVideoElement>(),
  setLocalCamRef: (s) =>
    set((state) => {
      if (state.localCamRef.current) {
        state.localCamRef.current.srcObject = s;
      }
      return {};
    }),
  localAudioRef: React.createRef<HTMLAudioElement>(),
  setLocalAudioRef: (s) =>
    set((state) => {
      if (state.localAudioRef.current) {
        state.localAudioRef.current.srcObject = s;
      }
      return {};
    }),
  remoteScreenRef: React.createRef<HTMLVideoElement>(),
  remoteCamRef: React.createRef<HTMLVideoElement>(),
  remoteAudioRef: React.createRef<HTMLAudioElement>(),

  overlayCanvas: null,
  setOverlayCanvas: (c) => set({ overlayCanvas: c }),

  // =========================================
  // MEDIA STREAMS
  // =========================================
  localStream: null,
  remoteStream: null,
  //screenStream: null,

  processedCamStream: null,
  setProcessedCamStream: (s) => set({ processedCamStream: s }),

  // =========================================
  // WEBRTC
  // =========================================
  pc: null,
  pcRef: { current: null },

  setPC: (pc) =>
    set((state) => ({
      pc,
      pcRef: { ...state.pcRef, current: pc }, // ⚠️ solo si pcRef es MutableRefObject
    })),
  callState: "idle",
  setCallState: (s) => set({ callState: s }),

  // =========================================
  // CALL ROUTING
  // =========================================
  inCall: false,
  incomingCall: null,

  setInCall: (v) => set({ inCall: v }),
  setIncomingCall: (v) => set({ incomingCall: v }),

  isCallModalOpen: false,
  setIsCallModalOpen: (v) => set({ isCallModalOpen: v }),

  targetId: "",
  setTargetId: (id) => set({ targetId: id }),

  targetUser: null,
  setTargetUser: (user) => set({ targetUser: user }),

  shareCamera: true,
  shareMic: true,
  shareScreen: false,

  setShareCamera: (v) => set({ shareCamera: v }),
  setShareMic: (v) => set({ shareMic: v }),
  setShareScreen: (v) => set({ shareScreen: v }),

  // ======================================================
  // START CAMERA + MIC
  // ======================================================
  startLocalMedia: async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });

    set({ localStream: stream });

    const cam = get().localCamRef.current;
    if (cam) cam.srcObject = stream;
  },

  stopLocalMedia: () => {
    const stream = get().localStream;
    if (!stream) return;

    stream.getTracks().forEach((t) => t.stop());
    set({ localStream: null });
  },

  setRemoteStream: (s: MediaStream) => set({ remoteStream: s }),

  // ======================================================
  // SCREEN SHARE
  // ======================================================
  startScreenShare: async () => {
    const screen = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: false,
    });

    set({ screenStream: screen });

    const pc = get().pc;
    if (!pc) return;

    const track = screen.getVideoTracks()[0];
    const sender = pc.getSenders().find((s) => s.track?.kind === "video");
    if (sender) sender.replaceTrack(track);

    const ref = get().localScreenRef.current;
    if (ref) ref.srcObject = screen;
  },

  stopScreenShare: () => {
    const screen = get().screenStream;
    if (!screen) return;

    screen.getTracks().forEach((t) => t.stop());
    set({ screenStream: null });

    const pc = get().pc;
    const cam = get().localStream?.getVideoTracks()[0];
    const sender = pc?.getSenders().find((s) => s.track?.kind === "video");
    if (sender && cam) sender.replaceTrack(cam);
  },

  // ======================================================
  // START CALL
  // ======================================================

  // ======================================================
  // ANSWER CALL
  // ======================================================

  //setScreenStream: (s) => set({ screenStream: s }),

  createPeerConnection: (remoteId: string, socket: Socket, myId: string) => {
    const {
      remoteScreenRef,
      remoteCamRef,
      remoteAudioRef,
      setRemoteStream,
      setRemoteSpeaking,
    } = get();

    const pc = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    });

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit("ice-candidate", {
          to: remoteId,
          fromId: myId,
          candidate: event.candidate,
        });
      }
    };

    pc.ontrack = (event) => {
      const stream = event.streams[0];
      setRemoteStream(stream);

      if (event.track.kind === "video") {
        if (event.track.label.toLowerCase().includes("screen")) {
          if (remoteScreenRef.current)
            remoteScreenRef.current.srcObject = stream;
        } else {
          if (remoteCamRef.current) remoteCamRef.current.srcObject = stream;
        }
      }

      if (event.track.kind === "audio") {
        if (remoteAudioRef.current) remoteAudioRef.current.srcObject = stream;
        
        // detector de voz remoto
        const audioTrack = stream.getAudioTracks()[0];
        if (audioTrack) {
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
            const isSpeaking = avg > 10; /* 
          setRemoteSpeaking(isSpeaking);
          requestAnimationFrame(detectVoice); */
            console.log("is speaking");
          };

          detectVoice();
        }
      }
    };

    pc.oniceconnectionstatechange = () => {
      console.log("ICE connection state:", pc.iceConnectionState);
    };

    return pc;
  },
}));
