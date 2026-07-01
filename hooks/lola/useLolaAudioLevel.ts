import { useCallback, useEffect, useRef, useState } from "react";

type WebkitAudioWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

export function useLolaAudioLevel() {
  const [mouthOpen, setMouthOpen] = useState(0);

  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const stopAudioLevel = useCallback(() => {
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    sourceRef.current?.disconnect();
    analyserRef.current?.disconnect();

    sourceRef.current = null;
    analyserRef.current = null;

    if (audioContextRef.current && audioContextRef.current.state !== "closed") {
      audioContextRef.current.close().catch(() => {
        // Ignore close errors in cleanup.
      });
    }

    audioContextRef.current = null;
    setMouthOpen(0);
  }, []);

  const startAudioLevel = useCallback(
    async (stream: MediaStream) => {
      stopAudioLevel();

      if (typeof window === "undefined") {
        return;
      }

      const AudioContextClass =
        window.AudioContext ||
        (window as WebkitAudioWindow).webkitAudioContext;

      if (!AudioContextClass) {
        console.warn("AudioContext não está disponível neste navegador.");
        return;
      }

      const audioContext = new AudioContextClass();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(stream);

      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.68;

      source.connect(analyser);

      audioContextRef.current = audioContext;
      analyserRef.current = analyser;
      sourceRef.current = source;

      if (audioContext.state === "suspended") {
        await audioContext.resume();
      }

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const updateMouth = () => {
        analyser.getByteTimeDomainData(dataArray);

        let sum = 0;

        for (let i = 0; i < dataArray.length; i += 1) {
          const normalized = (dataArray[i] - 128) / 128;
          sum += normalized * normalized;
        }

        const rms = Math.sqrt(sum / dataArray.length);

        // Ajuste de sensibilidade:
        // abaixo de 0.012 consideramos silêncio;
        // multiplicamos para transformar em escala visual de 0 a 1.
        const nextMouthOpen = Math.min(
          1,
          Math.max(0, (rms - 0.006) * 18)
        );

        setMouthOpen((current) => current * 0.42 + nextMouthOpen * 0.58);

        animationFrameRef.current = requestAnimationFrame(updateMouth);
      };

      updateMouth();
    },
    [stopAudioLevel]
  );

  useEffect(() => {
    return () => {
      stopAudioLevel();
    };
  }, [stopAudioLevel]);

  return {
    mouthOpen,
    startAudioLevel,
    stopAudioLevel,
  };
}