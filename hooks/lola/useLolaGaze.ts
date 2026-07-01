"use client";

import { useEffect, useRef, useState } from "react";
import type { LolaEyeFrame } from "../../types/lolaAvatar";

type UseLolaGazeOptions = {
  enabled?: boolean;
  minDelayMs?: number;
  maxDelayMs?: number;
  glanceDurationMs?: number;
};

type LolaGazeState = {
  eyeFrame: LolaEyeFrame | null;
};

export function useLolaGaze({
  enabled = true,
  minDelayMs = 4200,
  maxDelayMs = 9200,
  glanceDurationMs = 620,
}: UseLolaGazeOptions = {}): LolaGazeState {
  const [eyeFrame, setEyeFrame] = useState<LolaEyeFrame | null>(null);

  const gazeTimeoutRef = useRef<number | null>(null);
  const resetTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled) {
      clearAllTimeouts();
      setEyeFrame(null);
      return;
    }

    scheduleNextGaze();

    return () => {
      clearAllTimeouts();
    };

    function scheduleNextGaze() {
      clearGazeTimeout();

      const delay = randomBetween(minDelayMs, maxDelayMs);

      gazeTimeoutRef.current = window.setTimeout(() => {
        runGaze();
      }, delay);
    }

    function runGaze() {
      setEyeFrame("lookingLeft");

      resetTimeoutRef.current = window.setTimeout(() => {
        setEyeFrame(null);
        scheduleNextGaze();
      }, glanceDurationMs);
    }

    function clearGazeTimeout() {
      if (gazeTimeoutRef.current !== null) {
        window.clearTimeout(gazeTimeoutRef.current);
        gazeTimeoutRef.current = null;
      }
    }

    function clearAllTimeouts() {
      if (gazeTimeoutRef.current !== null) {
        window.clearTimeout(gazeTimeoutRef.current);
        gazeTimeoutRef.current = null;
      }

      if (resetTimeoutRef.current !== null) {
        window.clearTimeout(resetTimeoutRef.current);
        resetTimeoutRef.current = null;
      }
    }
  }, [enabled, minDelayMs, maxDelayMs, glanceDurationMs]);

  return {
    eyeFrame,
  };
}

function randomBetween(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

