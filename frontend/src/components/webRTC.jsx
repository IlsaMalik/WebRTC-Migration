import React, { useEffect, useRef } from "react";

export default function LiveTestingScreen({ wsUrl }) {
  const videoRef = useRef(null);

  useEffect(() => {
    let pc = new RTCPeerConnection({
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" }
      ],
    });

    const ws = new WebSocket(wsUrl);

    ws.onmessage = async (event) => {
      const message = JSON.parse(event.data);

      if (message.type === "offer") {
        await pc.setRemoteDescription(message);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        ws.send(JSON.stringify(answer));
      }

      if (message.candidate) {
        await pc.addIceCandidate(message.candidate);
      }
    };

    pc.ontrack = (event) => {
      videoRef.current.srcObject = event.streams[0];
    };

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        ws.send(JSON.stringify({
          candidate: event.candidate,
        }));
      }
    };

    return () => {
      pc.close();
      ws.close();
    };
  }, [wsUrl]);

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      style={{ width: "100%", height: "100%" }}
    />
  );
}
