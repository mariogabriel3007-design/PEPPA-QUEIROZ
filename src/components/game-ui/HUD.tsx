interface HUDProps {
  score: number;
  area: number;
  progresso: string;
  vida: number;
  comentario: string;
  onPause: () => void;
  onToggleFullscreen: () => void;
}

function PauseIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="6" y="4" width="4" height="16" rx="1" />
      <rect x="14" y="4" width="4" height="16" rx="1" />
    </svg>
  );
}

export function HUD({
  score,
  area,
  progresso,
  vida,
  comentario,
  onPause,
  onToggleFullscreen,
}: HUDProps) {
  return (
    <div className="hud">
      <div className="hud__info">
        <div className="hud__score">
          ☕ Cafés Sobesa: {score.toLocaleString()}
        </div>

        <div className="hud__meta">
          📍 Área {area} • Perguntas: {progresso}
        </div>

        <div className="hud__life">
          ❤️ Vida: {vida}/500
        </div>

        <div className="hud__comment">
          🐷 {comentario}
        </div>
      </div>

      <div className="hud__actions">
        <button
          onClick={onToggleFullscreen}
          className="hud__pause-btn"
          aria-label="Tela cheia"
          title="Tela cheia"
        >
          ⛶
        </button>

        <button
          onClick={onPause}
          className="hud__pause-btn"
          aria-label="Pausar jogo"
          title="Pausar"
        >
          <PauseIcon />
        </button>
      </div>
    </div>
  );
}