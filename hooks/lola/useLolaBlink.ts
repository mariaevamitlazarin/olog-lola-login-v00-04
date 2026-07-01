"use client";

import { useEffect, useRef, useState } from "react";

type UseLolaBlinkOptions = {
  enabled?: boolean;
  minDelayMs?: number;
  maxDelayMs?: number;
  blinkDurationMs?: number;
  doubleBlinkChance?: number;
};

export function useLolaBlink({
  enabled = true,
  minDelayMs = 2800,
  maxDelayMs = 6200,
  blinkDurationMs = 120,
  doubleBlinkChance = 0.18,
}: UseLolaBlinkOptions = {}) {
  const [isBlinking, setIsBlinking] = useState(false);

  const blinkTimeoutRef = useRef<number | null>(null);
  const reopenTimeoutRef = useRef<number | null>(null);
  const secondBlinkTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled) {
      clearAllTimeouts();
      setIsBlinking(false);
      return;
    }

    scheduleNextBlink();

    return () => {
      clearAllTimeouts();
    };

    function scheduleNextBlink() {
      clearBlinkTimeout();

      const delay = randomBetween(minDelayMs, maxDelayMs);

      blinkTimeoutRef.current = window.setTimeout(() => {
        runBlink();
      }, delay);
    }

    function runBlink() {
      setIsBlinking(true);

      reopenTimeoutRef.current = window.setTimeout(() => {
        setIsBlinking(false);

        const shouldDoubleBlink = Math.random() < doubleBlinkChance;

        if (shouldDoubleBlink) {
          secondBlinkTimeoutRef.current = window.setTimeout(() => {
            setIsBlinking(true);

            reopenTimeoutRef.current = window.setTimeout(() => {
              setIsBlinking(false);
              scheduleNextBlink();
            }, blinkDurationMs);
          }, 140);

          return;
        }

        scheduleNextBlink();
      }, blinkDurationMs);
    }

    function clearBlinkTimeout() {
      if (blinkTimeoutRef.current !== null) {
        window.clearTimeout(blinkTimeoutRef.current);
        blinkTimeoutRef.current = null;
      }
    }

    function clearAllTimeouts() {
      if (blinkTimeoutRef.current !== null) {
        window.clearTimeout(blinkTimeoutRef.current);
        blinkTimeoutRef.current = null;
      }

      if (reopenTimeoutRef.current !== null) {
        window.clearTimeout(reopenTimeoutRef.current);
        reopenTimeoutRef.current = null;
      }

      if (secondBlinkTimeoutRef.current !== null) {
        window.clearTimeout(secondBlinkTimeoutRef.current);
        secondBlinkTimeoutRef.current = null;
      }
    }
  }, [
    enabled,
    minDelayMs,
    maxDelayMs,
    blinkDurationMs,
    doubleBlinkChance,
  ]);

  return {
    isBlinking,
  };
}

function randomBetween(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}