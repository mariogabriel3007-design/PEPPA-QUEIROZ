import * as Phaser from "phaser";

// Typed events for React ↔ Phaser communication
export type GameEvents = {
  // Phaser → React
  "scene-ready": (scene: Phaser.Scene) => void;
  "loading-progress": (progress: number) => void;
  "loading-complete": () => void;
  "score-update": (score: number) => void;
  "game-over": (data: { score: number; title: string; message: string }) => void;
  "game-paused": () => void;
  "game-resumed": () => void;
  "question-open": (data: {
    id: string;
    pergunta: string;
    opcoes: string[];
    area: number;
    isFinalQuestion?: boolean;
    headline?: string;
  }) => void;
  "question-close": () => void;
  "hud-update": (data: { area: number; progresso: string; vida: number; comentario: string }) => void;

  // React → Phaser
  "start-game": () => void;
  "pause-game": () => void;
  "resume-game": () => void;
  "restart-game": () => void;
  "go-to-menu": () => void;
  "question-answered": (data: { id: string; answerIndex: number }) => void;
};

export const EventBus = new Phaser.Events.EventEmitter();
