import { Socket } from "socket.io-client";

export interface WebRTCClientOptions {
  socket: Socket;
  myId: string;
  remoteId: string;
  onRemoteStream?: (stream: MediaStream, kind: string, label: string) => void;
  onLocalStream?: (stream: MediaStream, kind: any) => void;
}

export default class WebRTCClient {
  private socket: Socket;
  private myId: string;
  private remoteId: string;

  private pc: RTCPeerConnection | null = null;
  private localStreams: MediaStream[] = [];

  private onRemoteStream?: (
    stream: MediaStream,
    kind: string,
    label: string
  ) => void;
  private onLocalStream?: (stream: MediaStream, kind: any) => void;

  // transceivers reserved at pc creation to keep stable m-line order
  private audioTransceiver: RTCRtpTransceiver | null = null;
  private camVideoTransceiver: RTCRtpTransceiver | null = null;
  private screenVideoTransceiver: RTCRtpTransceiver | null = null;

  private isNegotiating = false;

  private pendingCandidates: RTCIceCandidateInit[] = [];

  constructor(options: WebRTCClientOptions) {
    this.socket = options.socket;
    this.myId = options.myId;
    this.remoteId = options.remoteId;

    this.onRemoteStream = options.onRemoteStream;
    this.onLocalStream = options.onLocalStream;
  }

  getScreenTranseriver(){
    return this.screenVideoTransceiver
  }

  
  getCamTranseriver(){
    return this.camVideoTransceiver
  }

  getAudioTranseiver(){
    return this.audioTransceiver
  }

public async _addIceCandidate(candidate: RTCIceCandidateInit): Promise<void> {
  if (!this.pc) {
    // opcional: crear pc o buffer
    this.pendingCandidates.push(candidate);
    return;
  }
  // Si remoteDescription no está lista, almacenar
  if (!this.pc.remoteDescription) {
    this.pendingCandidates.push(candidate);
    return;
  }
  try {
    await this.pc.addIceCandidate(new RTCIceCandidate(candidate));
  } catch (err) {
    console.error("Error adding ICE candidate:", err);
  }
}

  // ============================================
  // 🟢 CREATE PEER CONNECTION (reserving transceivers)
  // ============================================
  public setRemoteDescription(offer: RTCSessionDescriptionInit) {
    if (!this.pc) throw new Error("no pc");
    this.pc.setRemoteDescription(new RTCSessionDescription(offer));
    console.log("[SDP] RemoteDescription aplicada:", this.pc.remoteDescription);
  }

  public createPeerConnection(isCaller:boolean): RTCPeerConnection {
    this.pc = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    });

    if(isCaller){
      this.audioTransceiver = this.pc.addTransceiver("audio", {
      direction: "inactive",
    });
    this.camVideoTransceiver = this.pc.addTransceiver("video", {
      direction: "sendrecv",
    });
    this.screenVideoTransceiver = this.pc.addTransceiver("video", {
      direction: "sendrecv"
    });
    }
  
    this.pc.oniceconnectionstatechange = () => {
  console.log("[ICE STATE]", this.pc?.iceConnectionState);
};

    // ICE sending
    this.pc.onicecandidate = (event) => {
      console.log(event.candidate,"candidato desde evento desde objecyo")
      if (event.candidate) {
        this.socket.emit("ice-candidate", {
          to: this.remoteId,
          fromId: this.myId,
          candidate: event.candidate,
        });
      }
    };

  // dentro de createPeerConnection
this.pc.ontrack = (event: RTCTrackEvent) => {
  console.log("%c🔥 ONTRACK DISPARADO:", "color: #4ade80; font-size: 14px", {
    track: event.track,
    kind: event.track.kind,
    label: event.track.label,
    streams: event.streams,
  });

  // 1) Obtén el stream real (fallback si event.streams está vacío)
  let stream: MediaStream | null = event.streams && event.streams[0] ? event.streams[0] : null;
  if (!stream) {
    // crear un MediaStream con el track si no viniera el array de streams
    stream = new MediaStream([event.track]);
    console.log("⚠️ ontrack: fallback creando MediaStream desde event.track");
  }

  const track = event.track;
  const kind = track.kind;

  // 2) distinguir screen vs cam usando getSettings()
  let isScreen = false;
  try {
    const settings = track.getSettings();
    isScreen = (settings as any).displaySurface !== undefined;
  } catch (e) {
    // algunos navegadores/track settings pueden fallar; seguimos con label como último recurso
    isScreen = track.label.toLowerCase().includes("screen");
  }

  const isCamera = kind === "video" && !isScreen;
  const isMic = kind === "audio";

  // 3) llamar callback con info
  if (this.onRemoteStream) {
    // envía el stream y un tipo simple en vez de solo label
    const label = isScreen ? "screen" : isCamera ? "cam" : track.label || "unknown";
    this.onRemoteStream(stream, kind, label);
  }

  // 4) asignar al elemento si existen refs globales (ejemplo: si los manejás fuera)
  // (no hagas esto si manejás assignment en el componente React)
  try {
    // Ejemplo: si tenés referencias globales (remoteCamRef, remoteScreenRef, remoteAudioRef)
    // Reemplaza estas variables por las tuyas o quita esta sección si haces assignment en el componente.
    if (isCamera && (window as any).remoteCamEl) {
      (window as any).remoteCamEl.srcObject = stream;
      (window as any).remoteCamEl.play?.().catch(()=>{});
    } else if (isScreen && (window as any).remoteScreenEl) {
      (window as any).remoteScreenEl.srcObject = stream;
      (window as any).remoteScreenEl.play?.().catch(()=>{});
    } else if (isMic && (window as any).remoteAudioEl) {
      (window as any).remoteAudioEl.srcObject = stream;
      (window as any).remoteAudioEl.play?.catch(()=>{});
    }
  } catch (err) {
    console.warn("Error asignando srcObject en ontrack:", err);
  }
};

    // Auto-negotiation (safely guarded)
    this.pc.onnegotiationneeded =null/*  async () => {
      if (!this.pc) return;
      if (this.isNegotiating) return;

      this.isNegotiating = true;
      try {
        // ensure stable -> if not stable you may want to wait; basic guard:
        if (this.pc.signalingState !== "stable") {
          // wait a tick and give the stack a chance (minimal)
          await new Promise((r) => setTimeout(r, 0));
        }

        const offer = await this.pc.createOffer();
        await this.pc.setLocalDescription(offer);

        this.socket.emit("renegotiate-offer", {
          to: this.remoteId,
          offer,
        });
      } catch (err) {
        console.error("Negotiation error:", err);
      } finally {
        this.isNegotiating = false;
      }
    }; */

    return this.pc;
  }

  // ============================================
  // 🟣 ADD LOCAL TRACK (camera/mic/screen) — use replaceTrack
  // ============================================
  public async addTrack(stream: MediaStream): Promise<void> {
    if (!this.pc) throw new Error("PeerConnection not initialized");

    this.localStreams.push(stream);

    // For each track, try to replace an existing transceiver sender's track.
    for (const track of stream.getTracks()) {
      if (track.kind === "audio") {
        if (this.audioTransceiver) {
          // replace existing sender track (this keeps m-lines unchanged)
          await this.audioTransceiver.sender.replaceTrack(track);
          // make transceiver send
          try {
            this.audioTransceiver.direction = "sendrecv";
          } catch (e) {
            // Some browsers allow setting direction, some don't — ignore if not allowed
          }
        } else {
          // Fallback: if no reserved transceiver, fallback to addTrack (less ideal)
          this.pc.addTrack(track, stream);
        }
      } else if (track.kind === "video") {
        if (track.label.toLowerCase().includes("screen")) {
          if (this.screenVideoTransceiver){

              await this.screenVideoTransceiver.sender.replaceTrack(track);
              this.screenVideoTransceiver.direction = "sendrecv";
          }
        } else {
          if (this.camVideoTransceiver){
              await this.camVideoTransceiver.sender.replaceTrack(track);
              this.camVideoTransceiver.direction = "sendrecv";

          }
        
        }

        /* if () {
          await this.videoTransceiver.sender.replaceTrack(track);
          try {
            this.videoTransceiver.direction = "sendrecv";
          } catch (e) {} */
        /*  } else {
          this.pc.addTrack(track, stream);
        } */
      } else {
        // other kinds (rare)
        this.pc.addTrack(track, stream);
      }
    }

    const kind = this.identifyStream(stream);
    if (this.onLocalStream) this.onLocalStream(stream, kind);
  }


public async _handleOffer(offer: RTCSessionDescriptionInit): Promise<void> {
  if (!this.pc) this.createPeerConnection(false);

  // 1. Set remote description
  await this.pc!.setRemoteDescription(offer);

  console.log("[SDP] RemoteDescription aplicada:",this.pc?.remoteDescription);
  // 2. Leer EXACTAMENTE los transceivers que vienen del remote
  const remoteTrans = this.pc!.getTransceivers();

  this.audioTransceiver = remoteTrans.find(
    t => t.receiver.track?.kind === "audio"
  ) || null;

  const videoTrans = remoteTrans.filter(
    t => t.receiver.track?.kind === "video"
  );

  // Asignar en orden
  this.camVideoTransceiver   = videoTrans[0] || null;
  this.screenVideoTransceiver = videoTrans[1] || null;

  // 3. Crear el answer
  const answer = await this.pc!.createAnswer();
  await this.pc!.setLocalDescription(answer);

  // 4. Enviar al remoto
  this.socket.emit("answer-call", {
    to: this.remoteId,
    fromId: this.myId,
    answer,
  });
}


  private identifyStream(stream: MediaStream) {
    const videoTracks = stream.getVideoTracks();
    const audioTracks = stream.getAudioTracks();

    const hasVideo = videoTracks.length > 0;
    const hasAudio = audioTracks.length > 0;

    let isScreen = false;
    let isCamera = false;

    if (hasVideo) {
      const track = videoTracks[0];
      const settings = track.getSettings();

      if ((settings as any).displaySurface) {
        isScreen = true;
      } else if (track.label.toLowerCase().includes("screen")) {
        isScreen = true;
      } else {
        isCamera = true;
      }
    }

    return {
      isScreen,
      isCamera,
      hasAudio,
      hasVideo,
    };
  }

  hasTracks() {
    const hasTracks = this.localStreams.some(
      (s) => s && s.getTracks().length > 0
    );
    if (!hasTracks) {
      console.warn("No local tracks available, call not started");
      return false;
    }
    return true;
  }

  createTranseivers(){
    if(!this.pc) return 
      // Reserve stable m-lines by creating inactive transceivers for audio/video
    this.audioTransceiver = this.pc.addTransceiver("audio", {
      direction: "inactive",
    });
    this.camVideoTransceiver = this.pc.addTransceiver("video", {
      direction: "inactive",
    });
    this.screenVideoTransceiver = this.pc.addTransceiver("video", {
      direction: "inactive",
    });
  }
  // ============================================
  // 🟡 REMOVE TRACK — replace with null (keep m-lines)
  // ============================================
  public removeTrack(kind: "audio" | "video", label: "screen" | "cam"): void {
    if (!this.pc) return;

    if (kind === "audio" && this.audioTransceiver) {
      // stop sending audio but keep the transceiver (m-line stays)
      this.audioTransceiver.sender.replaceTrack(null);
      try {
        this.audioTransceiver.direction = "inactive";
      } catch (e) {}
    } else if (kind === "video" && label=="cam" && this.camVideoTransceiver) {
      this.camVideoTransceiver.sender.replaceTrack(null);
      try {
        this.camVideoTransceiver.direction = "inactive";
      } catch (e) {}
    }
     else if (kind === "video" && label=="screen" && this.screenVideoTransceiver) {
      this.screenVideoTransceiver.sender.replaceTrack(null);
      try {
        this.screenVideoTransceiver.direction = "inactive";
      } catch (e) {}
    }
    
    else {
      // fallback: try to find a sender and remove it gracefully
      const senders = this.pc.getSenders();
      senders
        .filter((s) => s.track && s.track.kind === kind)
        .forEach((sender) => {
          try {
            sender.replaceTrack(null);
          } catch (e) {
            // last-resort: removeTrack (may change m-lines)
            try {
              this.pc!.removeTrack(sender);
            } catch (err) {}
          }
        });
    }
  }

  // ============================================
  // 🔵 HANDLE OFFER
  // ============================================
  public async handleOffer(offer: RTCSessionDescriptionInit): Promise<void> {
    if (!this.pc) this.createPeerConnection(false);

    await this.pc!.setRemoteDescription(new RTCSessionDescription(offer));

    console.log("[SDP] RemoteDescription aplicada:",this.pc?.remoteDescription);

    //this.ensureTransceiversMatchRemote()
     this._syncTransceiversWithRemote();

    const answer = await this.pc!.createAnswer();
    await this.pc!.setLocalDescription(answer);

    this.socket.emit("answer-call", {
      to: this.remoteId,
      fromId: this.myId,
      answer,
    });
  }


  /**
 * Reemplaza un track en un transceiver y ajusta direction.
 * Gestiona renegociación segura y evita errores comunes.
 */
async  updateTransceiverTrack(opts: {
  pc: RTCPeerConnection;
  transceiver: RTCRtpTransceiver | null;
  track: MediaStreamTrack | null;        // null para apagar
  desiredDirection?: RTCRtpTransceiverDirection; // ej: "sendrecv"
  socket: Socket;
  remoteId: string;
  myId: string;
}) {
  const {
    pc,
    transceiver,
    track,
    socket,
    remoteId,
    myId,
    desiredDirection = "sendrecv"
  } = opts;

  if (!pc) return;

  // --- 1) Si no hay transceiver, crear uno ----
  let t = transceiver;
  if (!t && track) {
    t = pc.addTransceiver(track, { direction: desiredDirection });
  }

  if (!t) return;

  // --- 2) Reemplazar el track (null para apagar)
  try {
    await t.sender.replaceTrack(track);
  } catch (e) {
    console.warn("Error en replaceTrack:", e);
  }

  // --- 3) Intentar setear direction (algunos browsers NO dejan)
  try {
    t.direction = desiredDirection;
  } catch {
    // ignore
  }

  // --- 4) RENEGOCIACIÓN SEGURA ---
  // Evita el clásico error: "remoteDescription was null"
  if (pc.signalingState === "stable") {
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    socket.emit("renegotiate-offer", {
      to: remoteId,
      fromId: myId,
      offer
    });
  } else {
    console.warn(
      "Saltando renegociación porque signalingState no es 'stable':",
      pc.signalingState
    );
  }
}

  private _syncTransceiversWithRemote() {
  if (!this.pc) return;

  const remote = this.pc.getTransceivers();

  // m-line 0 = audio
  this.audioTransceiver = remote[0];

  // m-line 1 = cam
  this.camVideoTransceiver = remote[1];

  // m-line 2 = screen
  this.screenVideoTransceiver = remote[2];
}


  private syncTransceiversWithRemote() {
  if (!this.pc) return;

  const remote = this.pc.getTransceivers();

  const audio = remote.find(t => t.receiver.track?.kind === "audio");

  const videoScreen = remote.filter(
    t => t.receiver.track?.kind === "video" && t.receiver.track?.label.includes("screen")
  );

  const videoCam = remote.filter(
    t => t.receiver.track?.kind === "video" && t.receiver.track?.label.includes("cam")
  );
  // asignar exactamente en el mismo orden que el offer remoto
  this.audioTransceiver = audio || this.pc.addTransceiver("audio");

  this.camVideoTransceiver =videoCam[0] || this.pc.addTransceiver("video");
  this.screenVideoTransceiver = videoScreen[0] || this.pc.addTransceiver("video");
}


  private ensureTransceiversMatchRemote() {
    if(!this.pc ) return 
  const remoteTrans = this.pc.getTransceivers();

  // remote defines m-line layout
  if (!this.audioTransceiver)
    this.audioTransceiver = remoteTrans.find(t => t.receiver.track.kind === "audio")
      || this.pc.addTransceiver("audio");

  const videos = remoteTrans.filter(t => t.receiver.track.kind === "video");

  if (!this.camVideoTransceiver)
    this.camVideoTransceiver = videos[0] || this.pc.addTransceiver("video");

  if (!this.screenVideoTransceiver)
    this.screenVideoTransceiver = videos[1] || this.pc.addTransceiver("video");
}
 
  async createOffer(to: string, fromId: string) {
    if (!this.pc) throw new Error("PeerConnection not initialized");
    



    const offer = await this.pc!.createOffer();
    await this.pc!.setLocalDescription(offer);
    console.log("Offer created and local description set");
    // send via signaling as you were doing
         this.socket.emit("call-user", {
        to,
        fromId,
        offer,
      }); 
  }

  // ============================================
  // 🔴 HANDLE ANSWER
  // ============================================
  public async handleAnswer(answer: RTCSessionDescriptionInit): Promise<void> {
    if (!this.pc) return;
    await this.pc!.setRemoteDescription(new RTCSessionDescription(answer));
  }

  // ============================================
  // ⚪ HANDLE ICE CANDIDATE
  // ============================================
  public async addIceCandidate(candidate: RTCIceCandidateInit): Promise<void> {
    if (!this.pc) return;
    if(!candidate) return 
    try {
      await this.pc.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (err) {
      console.error("Error adding ICE candidate:", err);
    }
  }

  // ============================================
  // 🛑 END CALL
  // ============================================
  public end(): void {
    this.localStreams.forEach((s) => {
      s.getTracks().forEach((t) => t.stop());
    });
    this.localStreams = [];

    if (this.pc) {
      this.pc.ontrack = null;
      this.pc.onicecandidate = null;
      try {
        this.audioTransceiver = null;
        this.screenVideoTransceiver = null;
        this.camVideoTransceiver = null;
        this.pc.close();
      } catch (e) {}
    }

    this.pc = null;
  }
}
