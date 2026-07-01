"use client";

import { useLolaGaze } from "./useLolaGaze";
import { useEffect, useRef, useState } from "react";
import type { LolaState } from "../../types/lola";
import type {
  LolaBrowFrame,
  LolaEyeFrame,
  LolaMouthFrame,
} from "../../types/lolaAvatar";
import { useLolaBlink } from "./useLolaBlink";

type UseLolaBehaviorEngineOptions = {
  state: LolaState;
  mouthOpen?: number;
  blinkEnabled?: boolean;
};

type LolaBehaviorState = {
  mouthFrame: LolaMouthFrame;
  eyeFrame: LolaEyeFrame;
  browFrame: LolaBrowFrame;
  isBlinking: boolean;
};

export function useLolaBehaviorEngine({
  state,
  mouthOpen = 0,
  blinkEnabled = true,
}: UseLolaBehaviorEngineOptions): LolaBehaviorState {
  const [mouthFrame, setMouthFrame] =
    useState<LolaMouthFrame>("closed");

  const lastMouthChangeRef = useRef(0);

  const blink = useLolaBlink({
    enabled: blinkEnabled && state !== "connecting" && state !== "error",
  });

  const gaze = useLolaGaze({
    enabled: state === "idle" || state === "listening",
  });

  useEffect(() => {
    const now = performance.now();
    const nextFrame = getStableMouthFrame(mouthOpen, mouthFrame);

    if (nextFrame === mouthFrame) return;

    const minimumHoldMs = 85;
    const timeSinceLastChange = now - lastMouthChangeRef.current;

    const shouldChangeImmediately =
      nextFrame === "closed" ||
      nextFrame === "open" ||
      nextFrame === "wide";

    if (!shouldChangeImmediately && timeSinceLastChange < minimumHoldMs) {
      return;
    }

    lastMouthChangeRef.current = now;
    setMouthFrame(nextFrame);
  }, [mouthOpen, mouthFrame]);

  const baseEyeFrame = getEyeFrameForState(state);

  const eyeFrame = blink.isBlinking
    ? "closed"
    : gaze.eyeFrame ?? baseEyeFrame;

  const browFrame = getBrowFrameForState(state);

  return {
    mouthFrame,
    eyeFrame,
    browFrame,
    isBlinking: blink.isBlinking,
  };
}

function getStableMouthFrame(
  mouthOpen: number,
  currentFrame: LolaMouthFrame
): LolaMouthFrame {
  const value = clamp(mouthOpen, 0, 1);

  switch (currentFrame) {
    case "closed":
      if (value > 0.13) return "small";
      return "closed";

    case "small":
      if (value < 0.05) return "closed";
      if (value > 0.38) return "medium";
      return "small";

    case "medium":
      if (value < 0.22) return "small";
      if (value > 0.68) return "open";
      return "medium";

    case "open":
      if (value < 0.48) return "medium";
      if (value > 0.86) return "wide";
      return "open";

    case "wide":
      if (value < 0.72) return "open";
      return "wide";

    default:
      return "closed";
  }
}

function getEyeFrameForState(state: LolaState): LolaEyeFrame {
  switch (state) {
    case "thinking":
      return "lookingUp";

    case "error":
      return "lookingLeft";

    case "idle":
    case "connecting":
    case "listening":
    case "speaking":
    default:
      return "open";
  }
}

function getBrowFrameForState(state: LolaState): LolaBrowFrame {
  switch (state) {
    case "listening":
      return "attentive";

    case "thinking":
    case "connecting":
    case "error":
      return "thinking";

    case "speaking":
      return "explaining";

    case "idle":
    default:
      return "neutral";
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
