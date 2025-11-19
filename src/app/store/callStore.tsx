import { create } from "zustand";
import React from "react";
import { Socket } from "socket.io-client";

// ============================
// TYPES
// ============================
interface CallMadePayload {
  from: string;
  offer: RTCSessionDescriptionInit;
}

interface CallStore {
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

  toggleMic: () => void;
  toggleCam: () => void;
  toggleScreen: () => void;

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
  micEnabled: true,
  camEnabled: false,
  screenEnabled: true,

  volume: 1,
  speaking: false,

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
