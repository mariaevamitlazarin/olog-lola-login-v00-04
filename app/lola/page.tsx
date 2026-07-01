"use client";

import { useRef, useState } from "react";
import { OlogbonLogo } from "../../components/OlogbonLogo";
import { LolaAvatar } from "../../components/lola/LolaAvatar";
import { LolaStatusPill } from "../../components/lola/LolaStatusPill";
import { LolaVoicePanel } from "../../components/lola/LolaVoicePanel";
import { useLolaAudioLevel } from "../../hooks/lola/useLolaAudioLevel";
import { useLolaMotionState } from "../../hooks/lola/useLolaMotionState";
import type {
  LolaConnectionStatus,
  LolaRealtimeEvent,
  LolaState,
} from "../../types/lola";
import "./lola.css";



export default function LolaPage() {
  const [lolaState, setLolaState] = useState<LolaState>("idle");
  const [connectionStatus, setConnectionStatus] =
  useState<LolaConnectionStatus>("disconnected");
  const [isConnected, setIsConnected] = useState(false);
  const [transcript, setTranscript] = useState<string>(
  "Olá, eu sou a Lola. Clique em “Falar com a Lola” para iniciar uma conversa por voz."
);

  const { mouthOpen, startAudioLevel, stopAudioLevel } = useLolaAudioLevel();

  const { visualState } = useLolaMotionState({
    baseState: lolaState,
    connectionStatus,
    mouthOpen,
  });

  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const dataChannelRef = useRef<RTCDataChannel | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const speakingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function startLola() {
    try {
      setLolaState("connecting");
      setConnectionStatus("connecting");
      setTranscript("Criando sessão segura da Lola...");


      const tokenResponse = await fetch("/api/realtime/session", {
        method: "POST",
      });

      const tokenData = await tokenResponse.json();

      if (!tokenResponse.ok) {
        throw new Error(
          tokenData?.details
            ? JSON.stringify(tokenData.details)
            : tokenData?.error || "Erro ao criar sessão realtime."
        );
      }

      const ephemeralKey = tokenData.value;

      if (!ephemeralKey) {
        throw new Error("A sessão realtime não retornou o token efêmero.");
      }

      const peerConnection = new RTCPeerConnection();
      peerConnectionRef.current = peerConnection;

      const audioElement = document.createElement("audio");
      audioElement.autoplay = true;
      audioElementRef.current = audioElement;

      peerConnection.ontrack = (event) => {
      const [remoteStream] = event.streams;

      if (!remoteStream) {
        return;
      }

  audioElement.srcObject = remoteStream;
  startAudioLevel(remoteStream);
};

      setTranscript("Solicitando acesso ao microfone...");

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      mediaStreamRef.current = mediaStream;

      mediaStream.getTracks().forEach((track) => {
        peerConnection.addTrack(track, mediaStream);
      });

      const dataChannel = peerConnection.createDataChannel("oai-events");
      dataChannelRef.current = dataChannel;

      dataChannel.addEventListener("open", () => {
        setIsConnected(true);
        setConnectionStatus("connected");
        setLolaState("listening");
        setTranscript("Lola conectada. Faça sua pergunta pelo microfone.");        
      });

      dataChannel.addEventListener("message", (message) => {
        try {
          const event = JSON.parse(message.data) as LolaRealtimeEvent;
          console.log("Realtime event:", event);

          

          if (event.type === "input_audio_buffer.speech_started") {
          if (speakingTimeoutRef.current) {
            clearTimeout(speakingTimeoutRef.current);
          }

            setLolaState("listening");
            setTranscript("Estou ouvindo sua pergunta...");
            }

          if (event.type === "input_audio_buffer.speech_stopped") {
            setLolaState("thinking");
            setTranscript("Entendi. Estou processando a resposta...");
            }

          const lolaIsStartingToRespond =
            event.type === "response.created" ||
            event.type === "response.output_item.added" ||
            event.type === "response.content_part.added" ||
            event.type === "response.audio.delta" ||
            event.type === "response.output_audio.delta" ||
            event.type === "response.audio_transcript.delta" ||
            event.type === "response.output_text.delta";

          if (lolaIsStartingToRespond) {
            markLolaSpeaking();
          }

          if (event.type === "response.done") {
            speakingTimeoutRef.current = setTimeout(() => {
            setLolaState("listening");
            setTranscript("Pode fazer outra pergunta.");
            }, 450);
          }

        
        
          if (event.type === "error") {
            setConnectionStatus("error");
            setLolaState("error");

            const errorMessage =
              typeof event.error === "object" &&
              event.error !== null &&
              "message" in event.error
              ? String((event.error as { message?: string }).message)
              : "Erro na sessão realtime.";

            setTranscript(`Erro da sessão realtime: ${errorMessage}`);
         }


        } catch (error) {
          console.error("Erro ao interpretar evento realtime:", error);
        }
      });

      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);

      const sdpResponse = await fetch(
        "https://api.openai.com/v1/realtime/calls",
        {
          method: "POST",
          body: offer.sdp,
          headers: {
            Authorization: `Bearer ${ephemeralKey}`,
            "Content-Type": "application/sdp",
          },
        }
      );

      if (!sdpResponse.ok) {
        const errorText = await sdpResponse.text();
        throw new Error(errorText);
      }

      const answerSdp = await sdpResponse.text();

      const answer: RTCSessionDescriptionInit = {
        type: "answer",
        sdp: answerSdp,
      };

      await peerConnection.setRemoteDescription(answer);
    } catch (error) {
      console.error(error);
      cleanupConnections();
      
      setIsConnected(false);
      setConnectionStatus("error");
      setLolaState("error");
      setTranscript(
        `Não consegui conectar a Lola. Detalhe técnico: ${String(error)}`
      );
      
    }
  }


  function stopLola() {
    setConnectionStatus("disconnecting");
    cleanupConnections();
    setIsConnected(false);
    setConnectionStatus("disconnected");
    setLolaState("idle");
    setTranscript(
    "Conversa encerrada. Clique em “Falar com a Lola” para iniciar novamente."
    );
  }

  function cleanupConnections() {
    stopAudioLevel();

    if (speakingTimeoutRef.current) {
    clearTimeout(speakingTimeoutRef.current);
    speakingTimeoutRef.current = null;
    }

    dataChannelRef.current?.close();
    peerConnectionRef.current?.close();

    mediaStreamRef.current?.getTracks().forEach((track) => {
      track.stop();
    });

    if (audioElementRef.current) {
      audioElementRef.current.pause();
      audioElementRef.current.srcObject = null;
    }

    dataChannelRef.current = null;
    peerConnectionRef.current = null;
    mediaStreamRef.current = null;
    audioElementRef.current = null;
  }

  function markLolaSpeaking() {
  if (speakingTimeoutRef.current) {
    clearTimeout(speakingTimeoutRef.current);
  }

  setLolaState("speaking");
  setTranscript("Lola está respondendo por voz...");

  speakingTimeoutRef.current = setTimeout(() => {
    setLolaState("listening");
    setTranscript("Pode fazer outra pergunta.");
  }, 450);
  }


  return (
    <main className="lola-page">
      <header className="lola-header">
        <OlogbonLogo />
        <nav className="lola-nav">
          <a href="/dashboard">Dashboard</a>
          <a href="/login">Sair</a>
        </nav>
      </header>

<section className="lola-hero">
  <div className="lola-copy">
    <p className="eyebrow">Ologbon — Lola Avatar em Tempo Real</p>

    <h1>
      Converse com a <span>Lola</span>, a interface inteligente da Ologbon.
    </h1>

    <p className="lola-description">
      A Lola foi criada para explicar, orientar e conectar desafios
      operacionais às soluções da Ologbon usando IA, contexto, voz,
      avatares e experiências digitais.
    </p>

    <div className="lola-actions">
      {!isConnected ? (
        <button onClick={startLola}>Falar com a Lola</button>
      ) : (
        <button onClick={stopLola}>Encerrar conversa</button>
      )}

      <LolaStatusPill state={visualState} />
    </div>
  </div>

  <LolaAvatar state={visualState} mouthOpen={mouthOpen} />
</section>

      <LolaVoicePanel
        state={visualState}
        connectionStatus={connectionStatus}
        transcript={transcript}
        isConnected={isConnected}
        onStart={startLola}
        onStop={stopLola}
       />
    </main>
  );
}
