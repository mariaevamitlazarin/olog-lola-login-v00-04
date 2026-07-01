import type { LolaState } from "../../types/lola";

type LolaStatusPillProps = {
  state: LolaState;
};

export function LolaStatusPill({ state }: LolaStatusPillProps) {
  return (
    <span className={`status-pill ${state}`}>
      {getStatusLabel(state)}
    </span>
  );
}

function getStatusLabel(state: LolaState) {
  switch (state) {
    case "connecting":
      return "Conectando";
    case "listening":
      return "Ouvindo";
    case "thinking":
      return "Pensando";
    case "speaking":
      return "Falando";
    case "error":
      return "Erro";
    default:
      return "Pronta";
  }
}