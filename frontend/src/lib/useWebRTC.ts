"use client";

import { useEffect, useState } from "react";
import { api } from "./api";

const ICE_SERVERS: RTCIceServer[] = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
];

function log(...args: unknown[]) {
  console.log("[WebRTC]", ...args);
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Unknown error";
}

// Student side: sends camera stream
export function useWebRTCStudent(studentId: string, enabled: boolean) {
  const [connected, setConnected] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled || !studentId) return;

    let cancelled = false;
    let pc: RTCPeerConnection | null = null;
    let stream: MediaStream | null = null;
    let iceCandidateCount = 0;
    let answerApplied = false;
    const pendingCandidates: RTCIceCandidateInit[] = [];
    const intervals: ReturnType<typeof setInterval>[] = [];

    async function start() {
      try {
        log("Student starting for", studentId);

        // 1. Get camera
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: "user" },
          audio: false,
        });
        if (cancelled) { stream.getTracks().forEach(t => t.stop()); return; }
        setCameraActive(true);
        setError(null);
        log("Got camera stream");

        // 2. Create peer connection
        pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });

        pc.oniceconnectionstatechange = () => {
          if (cancelled) return;
          const state = pc?.iceConnectionState;
          log("ICE state:", state);
          if (state === "connected" || state === "completed") {
            setConnected(true);
          } else if (state === "disconnected" || state === "failed") {
            setConnected(false);
          }
        };

        pc.onconnectionstatechange = () => {
          if (!cancelled) log("Connection state:", pc?.connectionState);
        };

        // 3. Add tracks
        stream.getTracks().forEach((track) => {
          pc!.addTrack(track, stream!);
        });

        // 4. Send own ICE candidates to backend
        pc.onicecandidate = (event) => {
          if (event.candidate && !cancelled) {
            log("Sending ICE candidate:", event.candidate.candidate?.substring(0, 50));
            api.webrtcIceCandidate(studentId, event.candidate.toJSON(), "student").catch((e) => {
              log("Failed to send ICE candidate:", e.message);
            });
          } else if (!event.candidate) {
            log("ICE gathering complete");
          }
        };

        // 5. Create and send offer (keep refreshing it every 5s until answered)
        const sendOffer = async () => {
          if (!pc || pc.signalingState !== "have-local-offer" || answerApplied || cancelled) return;
          try {
            await api.webrtcOffer(studentId, pc.localDescription!.toJSON());
            log("Offer sent/refreshed for", studentId);
          } catch (error) {
            log("Failed to send offer:", errorMessage(error));
          }
        };

        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        await sendOffer();

        // Re-send offer every 5 seconds until answer is received
        const refreshOffer = setInterval(sendOffer, 5000);
        intervals.push(refreshOffer);

        // 6. Start polling for answer
        const pollAnswer = setInterval(async () => {
          if (cancelled || !pc || answerApplied) return;
          try {
            const data = await api.webrtcGetAnswer(studentId);
            if (data?.answer && pc.signalingState === "have-local-offer") {
              log("Got answer, applying...");
              await pc.setRemoteDescription(new RTCSessionDescription(data.answer));
              answerApplied = true;
              clearInterval(pollAnswer);
              clearInterval(refreshOffer);
              // Flush any queued ICE candidates
              log("Flushing", pendingCandidates.length, "queued candidates");
              for (const c of pendingCandidates) {
                await pc.addIceCandidate(new RTCIceCandidate(c));
              }
              pendingCandidates.length = 0;
            }
          } catch {}
        }, 500);
        intervals.push(pollAnswer);

        // 7. Start polling for proctor ICE candidates
        const pollIce = setInterval(async () => {
          if (cancelled || !pc) return;
          try {
            const candidates = await api.webrtcGetIceCandidates(studentId, "proctor");
            if (candidates && candidates.length > iceCandidateCount) {
              log("Got", candidates.length - iceCandidateCount, "proctor ICE candidates");
              for (let i = iceCandidateCount; i < candidates.length; i++) {
                if (pc.signalingState === "have-local-offer") {
                  pendingCandidates.push(candidates[i]);
                } else if (pc.signalingState !== "closed") {
                  await pc.addIceCandidate(new RTCIceCandidate(candidates[i]));
                }
              }
              iceCandidateCount = candidates.length;
            }
          } catch {}
        }, 500);
        intervals.push(pollIce);

      } catch (error) {
        const message = errorMessage(error);
        log("ERROR:", message);
        if (!cancelled) setError(message || "Failed to start camera");
      }
    }

    start();

    return () => {
      cancelled = true;
      intervals.forEach(i => clearInterval(i));
      if (stream) stream.getTracks().forEach(t => t.stop());
      if (pc) pc.close();
      setConnected(false);
      setCameraActive(false);
    };
  }, [enabled, studentId]);

  return { connected, cameraActive, error };
}

// Proctor side: receives camera stream
export function useWebRTCProctor(studentId: string, enabled: boolean) {
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!enabled || !studentId) return;

    let cancelled = false;
    let pc: RTCPeerConnection | null = null;
    let offerApplied = false;
    let iceCandidateCount = 0;
    const pendingCandidates: RTCIceCandidateInit[] = [];
    const intervals: ReturnType<typeof setInterval>[] = [];

    async function start() {
      log("Proctor starting for", studentId);

      // 1. Create peer connection
      pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });

      pc.ontrack = (event) => {
        if (cancelled) return;
        log("Got remote track!", event.streams?.length, "streams");
        if (event.streams && event.streams[0]) {
          setRemoteStream(event.streams[0]);
        }
      };

      pc.oniceconnectionstatechange = () => {
        if (cancelled) return;
        const state = pc?.iceConnectionState;
        log("Proctor ICE state:", state);
        if (state === "connected" || state === "completed") {
          setConnected(true);
        } else if (state === "disconnected" || state === "failed") {
          setConnected(false);
          setRemoteStream(null);
        }
      };

      pc.onconnectionstatechange = () => {
        if (!cancelled) log("Proctor connection state:", pc?.connectionState);
      };

      // Send own ICE candidates to backend
      pc.onicecandidate = (event) => {
        if (event.candidate && !cancelled) {
          log("Proctor sending ICE candidate:", event.candidate.candidate?.substring(0, 50));
          api.webrtcIceCandidate(studentId, event.candidate.toJSON(), "proctor").catch((e) => {
            log("Proctor failed to send ICE candidate:", e.message);
          });
        } else if (!event.candidate) {
          log("Proctor ICE gathering complete");
        }
      };

      // 2. Poll for offer from student
      const pollOffer = setInterval(async () => {
        if (cancelled || !pc || offerApplied) return;
        try {
          const data = await api.webrtcGetOffer(studentId);
          if (data?.offer && pc.signalingState === "stable") {
            log("Got offer from student, applying...");
            await pc.setRemoteDescription(new RTCSessionDescription(data.offer));
            log("Creating answer...");
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            await api.webrtcAnswer(studentId, pc.localDescription!.toJSON());
            log("Answer sent to backend");
            offerApplied = true;
            clearInterval(pollOffer);
            // Flush queued ICE candidates
            log("Proctor flushing", pendingCandidates.length, "queued candidates");
            for (const c of pendingCandidates) {
              await pc.addIceCandidate(new RTCIceCandidate(c));
            }
            pendingCandidates.length = 0;
          }
        } catch {}
      }, 500);
      intervals.push(pollOffer);

      // 3. Poll for student ICE candidates
      const pollIce = setInterval(async () => {
        if (cancelled || !pc) return;
        try {
          const candidates = await api.webrtcGetIceCandidates(studentId, "student");
          if (candidates && candidates.length > iceCandidateCount) {
            log("Got", candidates.length - iceCandidateCount, "student ICE candidates");
            for (let i = iceCandidateCount; i < candidates.length; i++) {
                // Candidates cannot be added until the student's offer has
                // been applied. Once it has, add every later candidate
                // immediately; otherwise they would remain queued forever.
                if (!pc.remoteDescription) {
                  pendingCandidates.push(candidates[i]);
              } else if (pc.signalingState !== "closed") {
                await pc.addIceCandidate(new RTCIceCandidate(candidates[i]));
              }
            }
            iceCandidateCount = candidates.length;
          }
        } catch {}
      }, 500);
      intervals.push(pollIce);
    }

    start();

    return () => {
      cancelled = true;
      intervals.forEach(i => clearInterval(i));
      if (pc) pc.close();
      setRemoteStream(null);
      setConnected(false);
    };
  }, [enabled, studentId]);

  return { remoteStream, connected };
}
