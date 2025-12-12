import { Socket } from "socket.io-client";

export interface WebRTCClientOptions {
  socket: Socket;
  myId: string;
  remoteId: string;
  onRemoteStream?: (stream: MediaStream,kind:string,label:string) => void;
  onLocalStream?: (stream: MediaStream,kind:any) => void;
}

export default class WebRTCClient {
  private socket: Socket;
  private myId: string;
  private remoteId: string;

  private pc: RTCPeerConnection | null = null;
  private localStreams: MediaStream[] = [];

  private onRemoteStream?: (stream: MediaStream,kind:string,label:string) => void;
  private onLocalStream?: (stream: MediaStream,kind:any) => void;

  constructor(options: WebRTCClientOptions) {
    this.socket = options.socket;
    this.myId = options.myId;
    this.remoteId = options.remoteId;

    this.onRemoteStream = options.onRemoteStream;
    this.onLocalStream = options.onLocalStream;
  }

  // ============================================
  // 🟢 CREATE PEER CONNECTION
  // ============================================
  public setRemoteDescription(offer:RTCSessionDescriptionInit){
    if(!this.pc) throw new Error("fakk no pc ")
    this.pc.setRemoteDescription(
      new RTCSessionDescription(offer)
    );
  }
  public createPeerConnection(): RTCPeerConnection {
    this.pc = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    });



    // ICE sending
    this.pc.onicecandidate = (event) => {
      if (event.candidate) {
        console.log(event.candidate,"ea")
        this.socket.emit("ice-candidate", {
          to: this.remoteId,
          fromId: this.myId,
          candidate: event.candidate,
        });
      }
    };

    // When remote sends tracks
    this.pc.ontrack = (event: RTCTrackEvent) => {
      const stream = event.streams[0];
      const {kind,label} = event.track
      
      if (this.onRemoteStream) this.onRemoteStream(stream,kind,label);
    };



    // Auto-negotiation (when new tracks added)
    this.pc.onnegotiationneeded = async () => {
      if (!this.pc) return;
      try {
        const offer = await this.pc.createOffer();
        await this.pc.setLocalDescription(offer);

        this.socket.emit("renegotiate-offer", {
          to: this.remoteId,
          offer,
        });
      } catch (err) {
        console.error("Negotiation error:", err);
      }
    };

    return this.pc;
  }

  // ============================================
  // 🟣 ADD LOCAL TRACK (camera/mic/screen)
  // ============================================
  public async addTrack(stream: MediaStream): Promise<void> {
    if (!this.pc) throw new Error("PeerConnection not initialized");

    this.localStreams.push(stream);

    stream.getTracks().forEach((track) => {
      this.pc!.addTrack(track, stream);
    });

     // Clasificar el stream antes de enviarlo al callback
    const kind = this.identifyStream(stream);


    if (this.onLocalStream) this.onLocalStream(stream,kind);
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

    // Zoom, Meet, Discord usan esto
    if (settings.displaySurface) {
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
    hasVideo
  };
}

hasTracks(){

    console.log(this.localStreams)
   
     const hasTracks = this.localStreams.some(
        (s) => s && s.getTracks().length > 0
      );

      console.log(hasTracks)
      if (!hasTracks) {
        console.warn("No local tracks available, call not started");
        return false
      }

      return true
}


  // ============================================
  // 🟡 REMOVE TRACK
  // ============================================
  public removeTrack(kind: "audio" | "video"): void {
    if (!this.pc) return;

    const senders = this.pc.getSenders();
    senders
      .filter((s) => s.track && s.track.kind === kind)
      .forEach((sender) => {
        this.pc!.removeTrack(sender);
      });
  }

  // ============================================
  // 🔵 HANDLE OFFER
  // ============================================
  public async handleOffer(offer: RTCSessionDescriptionInit): Promise<void> {
    if (!this.pc) this.createPeerConnection();

    await this.pc!.setRemoteDescription(new RTCSessionDescription(offer));

    const answer = await this.pc!.createAnswer();
    await this.pc!.setLocalDescription(answer);

    this.socket.emit("answer-call", {
      to: this.remoteId,
      fromId: this.myId,
      answer,
    });
  }

  async createOffer(to:string,fromId:string){

    const offer = await this.pc!.createOffer();
      await this.pc!.setLocalDescription(offer);
      console.log("Offer created and local description set");

     /*  this.socket.emit("call-user", {
        to,
        fromId,
        offer,
      }); */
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

    try {
      await this.pc.addIceCandidate(new RTCIceCandidate(candidate));
      console.log(candidate)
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
      this.pc.close();
    }

    this.pc = null;
  }
}
