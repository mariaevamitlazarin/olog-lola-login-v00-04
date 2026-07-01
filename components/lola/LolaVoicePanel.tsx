import type { LolaConnectionStatus, LolaState } from "../../types/lola";

type LolaVoicePanelProps = {
  state: LolaState;
  connectionStatus: LolaConnectionStatus;
  transcript: string;
  isConnected: boolean;
  onStart: () => void;
  onStop: () => void;
};

export function LolaVoicePanel({
  state,
  connectionStatus,
  transcript,
  isConnected,
  onStart,
  onStop,
}: LolaVoicePanelProps) {
  return (
    <section className="lola-panel">
      <div className="lola-panel-header">
        <div>
          <p className="panel-label">Status da conversa</p>
          <p className="panel-status">
            {getPanelStatus(state, connectionStatus)}
          </p>
        </div>

        <button
          className="lola-panel-action"
          onClick={isConnected ? onStop : onStart}
          type="button"
        >
          {isConnected ? "Encerrar conversa" : "Falar com a Lola"}
        </button>
      </div>

      <p className="lola-panel-transcript">{transcript}</p>
    </section>
  );
}

function getPanelStatus(
  state: LolaState,
  connectionStatus: LolaConnectionStatus
) {
  if (connectionStatus === "connecting") {
    return "Preparando sessão segura da Lola.";
  }

  if (connectionStatus === "connected" && state === "listening") {
    return "Lola conectada. Pode falar pelo microfone.";
  }

  if (state === "thinking") {
    return "Lola está processando a resposta.";
  }

  if (state === "speaking") {
    return "Lola está respondendo por voz.";
  }

  if (state === "error" || connectionStatus === "error") {
    return "A conexão encontrou um problema.";
  }

  return "Aguardando início da conversa.";
}