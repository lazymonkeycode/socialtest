   /**
     * llegan los datos del stream
     * guardamos el Media stream de los tracks de la conexion los datos stream para mostrarlos
     */

    /*    pc.ontrack = (e) => {
  const track = e.track;

  if (track.kind === "video") {
    if (track.label.includes("Screen") || track.label.includes("display")) {
      // pantalla
      remoteScreenRef.srcObject = e.streams[0];
    } else {
      // webcam
      remoteCamRef.srcObject = e.streams[0];
    }
  }

  if (track.kind === "audio") {
    remoteAudioRef.srcObject = e.streams[0];
  }
}; */
    /*    pc.ontrack = (event) => {
  remoteStreamRef.current = event.streams[0];
  console.log("Remote track received:", event.streams[0]);
};
 */


 try {
 
   
    
    const camStream = await navigator.mediaDevices.getUserMedia({
      video: camEnabled,
      audio: micEnabled,
    });

    
    camStream.getTracks().forEach((track) => pc.addTrack(track, camStream));
 
     let camStream: MediaStream | null = null;
     let displayStream: MediaStream | null = null;

      /* try {
        if(camEnabled){

          camStream = await navigator.mediaDevices.getUserMedia({ video: true });
          camStream.getTracks().forEach((t) => pc!.addTrack(t, camStream!));
          if (localCamRef.current) localCamRef.current.srcObject = camStream;
          console.log("Local camera obtained:", camStream);
        }
      } catch (err) {
        console.warn("Could not get camera:", err);
      }
 */
   
/*     if (localCamRef.current) localCamRef.current.srcObject = camStream;
    if (localAudioRef.current) localAudioRef.current.srcObject = camStream; */
    //setLocalStream(camStream);

    // 3️⃣ Opcional: compartir pantalla si está activada
     if (screenEnabled) {
       
      try {
        displayStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,audio:true
        });
        displayStream
          .getTracks()
          .forEach((t) => pc!.addTrack(t, displayStream!));
        if (localScreenRef.current)
          localScreenRef.current.srcObject = displayStream;
        console.log("Local displayStream obtained:", displayStream);
      } catch (err) {
        console.warn("Could not get display media:", err);
      }
     
    }
 
    
      // --- Micrófono ---
      let micStream: MediaStream | null = null;
     /*  try {
        micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        micStream.getAudioTracks().forEach((t) => pc!.addTrack(t, micStream!));
        if (localAudioRef.current) localAudioRef.current.srcObject = micStream;
        console.log("Local microphone obtained:", micStream);
      } catch (err) {
        console.warn("Could not get microphone:", err);
      }
 */

    /* const hasTracks = [displayStream, camStream, micStream].some(
        (s) => s && s.getTracks().length > 0
      );
      if (!hasTracks) {
       // endCall()
        console.warn("No local tracks available, call not started");
       // socket.emit("end-call",{to:targetUser?._id})
        return;
      } */

    // 4️⃣ Crear answer y set local description
     const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    console.log("Local description (answer) set");
 
    // 5️⃣ Enviar respuesta al usuario remoto
 /*    socket.emit("answer-call", { to: incomingCall.from, fromId: myId, answer });
    console.log("Answer sent");
 */
    // 6️⃣ Actualizar estados
    //setInCall(true);
   /*  setCallState("inCall")
    setIncomingCall(null); */

  } catch (err) {
    console.error("Error answering call:", err);
  }

  useEffect(() => {
  if (localCamRef.current && localStream) {
    localCamRef.current.srcObject = localStream;
    localCamRef.current.play().catch(console.error);
  }
}, [localCamRef, localStream]);
  

useEffect(() => {
  if (remoteCamRef.current && remoteStream) {
    remoteCamRef.current.srcObject = remoteStream;
    remoteCamRef.current.play().catch(console.error);
  }
}, [remoteCamRef, remoteStream]);


useEffect(() => {
  if (localScreenRef.current && localStream) {
    localScreenRef.current.srcObject = localStream;
    localScreenRef.current.play().catch(console.error);
  }
}, [localScreenRef, localStream]);


useEffect(() => {
  if (remoteScreenRef.current && remoteStream) {
    remoteScreenRef.current.srcObject = remoteStream;
    remoteScreenRef.current.play().catch(console.error);
  }
}, [remoteScreenRef, remoteStream]);
