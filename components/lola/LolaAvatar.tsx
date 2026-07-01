"use client";

import type { LolaState } from "../../types/lola";
import {
  LOLA_AVATAR_ASSET_LIST,
  LOLA_AVATAR_ASSETS,
} from "../../types/lolaAvatar";
import { useLolaImagePreload } from "../../hooks/lola/useLolaImagePreload";
import { useLolaBehaviorEngine } from "../../hooks/lola/useLolaBehaviorEngine";
import { LolaAvatarLayer } from "./LolaAvatarLayer";

type LolaAvatarProps = {
  state: LolaState;
  mouthOpen?: number;
};

export function LolaAvatar({ state, mouthOpen = 0 }: LolaAvatarProps) {
  const preload = useLolaImagePreload(LOLA_AVATAR_ASSET_LIST);

  const behavior = useLolaBehaviorEngine({
    state,
    mouthOpen,
  });

  return (
    <div className={`lola-avatar-card avatar-state-${state}`}>
      <div
        className="avatar-stage lola-layered-avatar-stage"
        role="img"
        aria-label="Lola, avatar operacional da Ologbon"
      >
        <div
          className={[
            "lola-layered-avatar-frame",
            `state-${state}`,
            preload.isReady ? "assets-ready" : "assets-loading",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <LolaAvatarLayer
            name="base"
            frames={LOLA_AVATAR_ASSETS.base}
            activeFrame="base"
            zIndex={1}
            fallbackSrc="/lola/avatar/lola-mouth-00-closed.png"
          />

          <LolaAvatarLayer
            name="eyes"
            frames={LOLA_AVATAR_ASSETS.eyes}
            activeFrame={behavior.eyeFrame}
            zIndex={2}
            fallbackSrc={LOLA_AVATAR_ASSETS.eyes.open}
          />

          <LolaAvatarLayer
            name="brows"
            frames={LOLA_AVATAR_ASSETS.brows}
            activeFrame={behavior.browFrame}
            zIndex={3}
            fallbackSrc={LOLA_AVATAR_ASSETS.brows.neutral}
          />

          <LolaAvatarLayer
            name="mouth"
            frames={LOLA_AVATAR_ASSETS.mouth}
            activeFrame={behavior.mouthFrame}
            zIndex={4}
            fallbackSrc={LOLA_AVATAR_ASSETS.mouth.closed}
          />
        </div>
      </div>

      <div className="avatar-caption">
        <strong>Lola</strong>
        <span>{getAvatarCaption(state)}</span>
      </div>
    </div>
  );
}

function getAvatarCaption(state: LolaState) {
  switch (state) {
    case "connecting":
      return "Preparando conexão inteligente";

    case "listening":
      return "Ouvindo sua pergunta";

    case "thinking":
      return "Interpretando o contexto";

    case "speaking":
      return "Respondendo em tempo real";

    case "error":
      return "Aguardando reconexão";

    default:
      return "Avatar operacional da Ologbon";
  }
}
