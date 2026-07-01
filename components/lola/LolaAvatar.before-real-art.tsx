import type { LolaState } from "../../types/lola";

type LolaAvatarProps = {
  state: LolaState;
  mouthOpen?: number;
};

export function LolaAvatar({ state, mouthOpen = 0 }: LolaAvatarProps) {
  const normalizedMouthOpen = clamp(mouthOpen, 0, 1);

  const mouthHeight = 8 + normalizedMouthOpen * 30;
  const mouthWidth = 38 + normalizedMouthOpen * 16;
  const mouthScaleY = 1 + normalizedMouthOpen * 0.18;

  return (
    <div className={`lola-avatar-card avatar-state-${state}`}>
      <div className="avatar-stage" aria-label="Avatar Lola">
        <div className={`avatar-aura ${state}`}></div>

        <div className={`avatar-orb ${state}`}>
          <div className={`avatar-character ${state}`}>
            <div className="avatar-face">
              <div className="avatar-headphones"></div>

              <div className="avatar-brow">
                <span></span>
                <span></span>
              </div>

              <div className="avatar-eyes">
                <span></span>
                <span></span>
              </div>

              <div className="avatar-mouth-area">
                <div
                  className="avatar-mouth"
                  style={{
                    height: `${mouthHeight}px`,
                    width: `${mouthWidth}px`,
                    transform: `scaleY(${mouthScaleY})`,
                  }}
                ></div>
              </div>
            </div>
          </div>

          <div className="avatar-listening-ring"></div>
          <div className="avatar-speaking-wave wave-one"></div>
          <div className="avatar-speaking-wave wave-two"></div>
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

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}