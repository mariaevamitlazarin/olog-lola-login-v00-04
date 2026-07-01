import { useEffect, useMemo, useRef, useState } from "react";
import type { LolaConnectionStatus, LolaState } from "../../types/lola";

type UseLolaMotionStateParams = {
  baseState: LolaState;
  connectionStatus: LolaConnectionStatus;
  mouthOpen: number;
  threshold?: number;
  releaseDelayMs?: number;
};

export function useLolaMotionState({
  baseState,
  connectionStatus,
  mouthOpen,
  threshold = 0.035,
  releaseDelayMs = 280,
}: UseLolaMotionStateParams) {
  const [audioIsSpeaking, setAudioIsSpeaking] = useState(false);
  const releaseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (connectionStatus !== "connected") {
      if (releaseTimeoutRef.current) {
        clearTimeout(releaseTimeoutRef.current);
        releaseTimeoutRef.current = null;
      }

      setAudioIsSpeaking(false);
      return;
    }

    if (mouthOpen > threshold) {
      if (releaseTimeoutRef.current) {
        clearTimeout(releaseTimeoutRef.current);
        releaseTimeoutRef.current = null;
      }

      setAudioIsSpeaking(true);
      return;
    }

    if (releaseTimeoutRef.current) {
      clearTimeout(releaseTimeoutRef.current);
    }

    releaseTimeoutRef.current = setTimeout(() => {
      setAudioIsSpeaking(false);
      releaseTimeoutRef.current = null;
    }, releaseDelayMs);

    return () => {
      if (releaseTimeoutRef.current) {
        clearTimeout(releaseTimeoutRef.current);
        releaseTimeoutRef.current = null;
      }
    };
  }, [connectionStatus, mouthOpen, releaseDelayMs, threshold]);

  const visualState = useMemo<LolaState>(() => {
    if (baseState === "error") {
      return "error";
    }

    if (baseState === "connecting" || connectionStatus === "connecting") {
      return "connecting";
    }


   if (audioIsSpeaking) {
    return "speaking";
   }




    return baseState;
  }, [audioIsSpeaking, baseState, connectionStatus]);

  return {
    visualState,
    audioIsSpeaking,
  };
}