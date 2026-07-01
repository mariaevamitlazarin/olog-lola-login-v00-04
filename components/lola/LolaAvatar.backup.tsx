import type { LolaState } from "../../types/lola";

type LolaAvatarProps = {
  state: LolaState;
};

export function LolaAvatar({ state }: LolaAvatarProps) {
  return (
    <div className="lola-avatar-card">
      <div className={`avatar-orb ${state}`}>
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
  );
}