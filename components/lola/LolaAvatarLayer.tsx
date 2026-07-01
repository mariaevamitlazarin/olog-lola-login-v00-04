"use client";

import { useState } from "react";

type LolaAvatarLayerProps<TFrame extends string> = {
  name: string;
  frames: Readonly<Record<TFrame, string>>;
  activeFrame: TFrame;
  zIndex: number;
  fallbackSrc?: string;
  className?: string;
};

export function LolaAvatarLayer<TFrame extends string>({
  name,
  frames,
  activeFrame,
  zIndex,
  fallbackSrc,
  className = "",
}: LolaAvatarLayerProps<TFrame>) {
  const [failedFrames, setFailedFrames] = useState<
    Partial<Record<TFrame, boolean>>
  >({});

  const entries = Object.entries(frames) as Array<[TFrame, string]>;
  const internalFallbackSrc = fallbackSrc ?? entries[0]?.[1];

  return (
    <>
      {entries.map(([frame, source]) => {
        const didFail = failedFrames[frame];
        const imageSource = didFail && internalFallbackSrc
          ? internalFallbackSrc
          : source;

        const isActive = frame === activeFrame;

        return (
          <img
            key={`${name}-${frame}`}
            src={imageSource}
            alt=""
            aria-hidden="true"
            draggable={false}
            decoding="async"
            loading="eager"
            width={1200}
            height={1600}
            className={[
              "lola-avatar-layer",
              `lola-avatar-layer-${name}`,
              `lola-avatar-frame-${String(frame)}`,
              isActive ? "active" : "",
              className,
            ]
              .filter(Boolean)
              .join(" ")}
            data-layer={name}
            data-frame={String(frame)}
            style={{ zIndex }}
            onError={() => {
              if (failedFrames[frame]) return;

              setFailedFrames((current) => ({
                ...current,
                [frame]: true,
              }));
            }}
          />
        );
      })}
    </>
  );
}