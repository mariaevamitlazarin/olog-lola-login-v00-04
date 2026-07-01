"use client";

import { useRef, useState } from "react";
import { OlogbonLogo } from "../../components/OlogbonLogo";
import "./lola.css";

type LolaState = "idle" | "listening" | "thinking" | "speaking";

export default function LolaPage() {
  const [lolaState, setLolaState] = useState<LolaState>("idle");
  const [isConnected, setIsConnected] = useState(false);
  const [transcript, setTranscript] = useState<string>(
    "Olá, eu sou a Lola. Clique em “Falar com a Lola” para iniciar uma conversa por voz."
  );

  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const dataChannelRef = useRef<RTCDataChannel | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);

  async function startLola() {
    try {
      setLolaState("thinking");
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
        audioElement.srcObject = event.streams[0];
        setLolaState("speaking");
        setTranscript("Lola está respondendo por voz...");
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
        setLolaState("listening");
        setTranscript("Lola conectada. Faça sua pergunta pelo microfone.");
      });

      dataChannel.addEventListener("message", (message) => {
        try {
          const event = JSON.parse(message.data);
          console.log("Realtime event:", event);

          if (event.type === "input_audio_buffer.speech_started") {
            setLolaState("listening");
            setTranscript("Estou ouvindo sua pergunta...");
          }

          if (event.type === "input_audio_buffer.speech_stopped") {
            setLolaState("thinking");
            setTranscript("Entendi. Estou processando a resposta...");
          }

          if (event.type === "response.audio.delta") {
            setLolaState("speaking");
            setTranscript("Lola está respondendo por voz...");
          }

          if (event.type === "response.done") {
            setLolaState("listening");
            setTranscript("Pode fazer outra pergunta.");
          }

          if (event.type === "error") {
            setLolaState("idle");
            setTranscript(
              event.error?.message
                ? `Erro da sessão realtime: ${event.error.message}`
                : "Erro na sessão realtime."
            );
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
      setLolaState("idle");
      setTranscript(
        `Não consegui conectar a Lola. Detalhe técnico: ${String(error)}`
      );
    }
  }

  function stopLola() {
    cleanupConnections();
    setIsConnected(false);
    setLolaState("idle");
    setTranscript("Conversa encerrada. Clique em “Falar com a Lola” para iniciar novamente.");
  }

  function cleanupConnections() {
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

            <span className={`status-pill ${lolaState}`}>
              {getStatusLabel(lolaState)}
            </span>
          </div>
        </div>

        <div className="lola-avatar-card">
          <div className={`avatar-orb ${lolaState}`}>
            <div className="avatar-face">
              <div className="avatar-headphones"></div>
              <div className="avatar-eyes">
                <span></span>
                <span></span>
              </div>
              <div className="avatar-mouth"></div>
            </div>
          </div>

          <div className="avatar-caption">
            <strong>Lola</strong>
            <span>Avatar operacional da Ologbon</span>
          </div>
        </div>
      </section>

      <section className="lola-panel">
        <p className="panel-label">Status da conversa</p>
        <p>{transcript}</p>
      </section>
    </main>
  );
}

function getStatusLabel(state: LolaState) {
  switch (state) {
    case "listening":
      return "Ouvindo";
    case "thinking":
      return "Pensando";
    case "speaking":
      return "Falando";
    default:
      return "Pronta";
  }
}