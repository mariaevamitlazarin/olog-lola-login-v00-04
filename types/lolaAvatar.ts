export type LolaBaseFrame = "base";

export type LolaMouthFrame =
  | "closed"
  | "small"
  | "medium"
  | "open"
  | "wide";

export type LolaEyeFrame =
  | "open"
  | "closed"
  | "lookingLeft"
  | "lookingUp";

export type LolaBrowFrame =
  | "neutral"
  | "attentive"
  | "thinking"
  | "explaining";

export const LOLA_AVATAR_ASSETS = {
  base: {
    base: "/lola/avatar/lola-base.webp",
  },

  eyes: {
    open: "/lola/avatar/eyes-open.webp",
    closed: "/lola/avatar/eyes-closed.webp",
    lookingLeft: "/lola/avatar/eyes-looking-left.webp",
    lookingUp: "/lola/avatar/eyes-looking-up.webp",
  },

  brows: {
    neutral: "/lola/avatar/brow-neutral.webp",
    attentive: "/lola/avatar/brow-attentive.webp",
    thinking: "/lola/avatar/brow-thinking.webp",
    explaining: "/lola/avatar/brow-explaining.webp",
  },

  mouth: {
    closed: "/lola/avatar/mouth-closed.webp",
    small: "/lola/avatar/mouth-small.webp",
    medium: "/lola/avatar/mouth-medium.webp",
    open: "/lola/avatar/mouth-open.webp",
    wide: "/lola/avatar/mouth-wide.webp",
  },
} as const;

export const LOLA_AVATAR_ASSET_LIST = [
  ...Object.values(LOLA_AVATAR_ASSETS.base),
  ...Object.values(LOLA_AVATAR_ASSETS.eyes),
  ...Object.values(LOLA_AVATAR_ASSETS.brows),
  ...Object.values(LOLA_AVATAR_ASSETS.mouth),
];
