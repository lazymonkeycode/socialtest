export type MediaConfig = {
  video?: boolean | MediaTrackConstraints;
  audio?: boolean | MediaTrackConstraints;
  screen?: boolean;
};

export class MediaManager {
  private cameraStream: MediaStream | null = null;
  private microphoneStream: MediaStream | null = null;
  private screenStream: MediaStream | null = null;

  constructor(private defaultConfig: MediaConfig = {}) {}

  /**
   * 🟦 Captura cámara y/o micrófono
   */
  public async getUserStream(config?: MediaConfig): Promise<MediaStream> {
    const finalConfig: MediaConfig = {
      video: config?.video ?? this.defaultConfig.video ?? false,
      audio: config?.audio ?? this.defaultConfig.audio ?? false,
    };

    if (!finalConfig.video && !finalConfig.audio) {
      throw new Error("Must request at least video or audio");
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      video: finalConfig.video,
      audio: finalConfig.audio,
    });

    if (finalConfig.video) this.cameraStream = stream;
    if (finalConfig.audio) this.microphoneStream = stream;

    return stream;
  }

  /**
   * 🟩 Captura pantalla (video y opcional audio)
   */
  public async getScreenStream(
    includeAudio: boolean = true
  ): Promise<MediaStream> {
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: includeAudio,
    });

    this.screenStream = stream;
    return stream;
  }

  /**
   * 🔴 Devuelve la cámara si ya existe
   */
  public getCameraStream(): MediaStream | null {
    return this.cameraStream;
  }

  /**
   * 🔊 Devuelve micrófono si ya existe
   */
  public getMicrophoneStream(): MediaStream | null {
    return this.microphoneStream;
  }

  /**
   * 🖥️ Devuelve la pantalla si ya existe
   */
  public getScreen(): MediaStream | null {
    return this.screenStream;
  }

  /**
   * ❌ Detiene todos los tracks y libera permisos
   */
  public stopAll(): void {
    [this.cameraStream, this.microphoneStream, this.screenStream].forEach(
      (stream) => {
        stream?.getTracks().forEach((t) => t.stop());
      }
    );

    this.cameraStream = null;
    this.microphoneStream = null;
    this.screenStream = null;
  }

  /**
   * 🔄 Cambia resolución, FPS u otras constraints (cámara)
   */
  public async updateCameraConstraints(
    constraints: MediaTrackConstraints
  ): Promise<MediaStream> {
    if (!this.cameraStream)
      throw new Error("Camera stream not initialized");

    const videoTrack = this.cameraStream.getVideoTracks()[0];

    await videoTrack.applyConstraints(constraints);
    return this.cameraStream;
  }

  /**
   * 🎤 Cambia configuración del micrófono
   */
  public async updateMicConstraints(
    constraints: MediaTrackConstraints
  ): Promise<MediaStream> {
    if (!this.microphoneStream)
      throw new Error("Microphone stream not initialized");

    const audioTrack = this.microphoneStream.getAudioTracks()[0];
    await audioTrack.applyConstraints(constraints);
    return this.microphoneStream;
  }
}
