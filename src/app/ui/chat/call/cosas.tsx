/* const endCall = () => {
  // 1️⃣ Detener todos los tracks locales
  if (localStream) localStream.getTracks().forEach(t => t.stop());
  if (screenStream) screenStream.getTracks().forEach(t => t.stop());

  // 2️⃣ Limpiar refs
  if (localCamRef.current) localCamRef.current.srcObject = null;
  if (localScreenRef.current) localScreenRef.current.srcObject = null;
  if (localAudioRef.current) localAudioRef.current.srcObject = null;
  if (remoteCamRef.current) remoteCamRef.current.srcObject = null;
  if (remoteScreenRef.current) remoteScreenRef.current.srcObject = null;
  if (remoteAudioRef.current) remoteAudioRef.current.srcObject = null;

  // 3️⃣ Cerrar la conexión WebRTC
  if (pc) {
    pc.ontrack = null;
    pc.onicecandidate = null;
    pc.close();
  }

  // 4️⃣ Resetear estados en el store
  setLocalStream(null);
  setScreenStream(null);
  setRemoteStream(null);
  setPC(null);
  setInCall(false);
  setIncomingCall(null);
  setTargetUser(null);

  // 5️⃣ Detener cualquier detector de voz activo
  setSpeaking(false);
  setRemoteSpeaking(false);

  // 6️⃣ Cerrar modal
  setIsCallModalOpen(false);
}; */


