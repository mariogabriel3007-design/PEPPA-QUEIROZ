import { useState, useEffect, useCallback } from "react";
import { EventBus } from "./EventBus";

export type GameScreen = "loading" | "menu" | "playing" | "paused" | "gameover";

export interface ActiveQuestion {
  id: string;
  pergunta: string;
  opcoes: string[];
  area: number;
  isFinalQuestion?: boolean;
  headline?: string;
}

export interface GameState {
  screen: GameScreen;
  score: number;
  loadingProgress: number;
  finalScore: number;
  finalTitle: string;
  finalMessage: string;
  activeQuestion: ActiveQuestion | null;
  area: number;
  progresso: string;
  vida: number;
  comentario: string;
}

export function useGameState() {
  const [state, setState] = useState<GameState>({
    screen: "loading",
    score: 0,
    loadingProgress: 0,
    finalScore: 0,
    finalTitle: "",
    finalMessage: "",
    activeQuestion: null,
    area: 1,
    progresso: "0/6",
    vida: 500,
    comentario: "",
  });

  useEffect(() => {
    const onLoadingProgress = (progress: number) => {
      setState((s) => ({ ...s, loadingProgress: progress }));
    };

    const onLoadingComplete = () => {
      setState((s) => ({ ...s, screen: "menu" }));
    };

    const onScoreUpdate = (score: number) => {
      setState((s) => ({ ...s, score }));
    };

    const onGamePaused = () => {
      setState((s) => ({ ...s, screen: "paused" }));
    };

    const onGameResumed = () => {
      setState((s) => ({ ...s, screen: "playing" }));
    };

    const onGameOver = ({
      score,
      title,
      message,
    }: {
      score: number;
      title: string;
      message: string;
    }) => {
      setState((s) => ({
        ...s,
        screen: "gameover",
        finalScore: score,
        finalTitle: title,
        finalMessage: message,
      }));
    };

    const onQuestionOpen = (question: ActiveQuestion) => {
      setState((s) => ({ ...s, activeQuestion: question }));
    };

    const onQuestionClose = () => {
      setState((s) => ({ ...s, activeQuestion: null }));
    };

    const onHudUpdate = ({
      area,
      progresso,
      vida,
      comentario,
    }: {
      area: number;
      progresso: string;
      vida: number;
      comentario: string;
    }) => {
      setState((s) => ({ ...s, area, progresso, vida, comentario }));
    };

    EventBus.on("loading-progress", onLoadingProgress);
    EventBus.on("loading-complete", onLoadingComplete);
    EventBus.on("score-update", onScoreUpdate);
    EventBus.on("game-paused", onGamePaused);
    EventBus.on("game-resumed", onGameResumed);
    EventBus.on("game-over", onGameOver);
    EventBus.on("question-open", onQuestionOpen);
    EventBus.on("question-close", onQuestionClose);
    EventBus.on("hud-update", onHudUpdate);

    return () => {
      EventBus.off("loading-progress", onLoadingProgress);
      EventBus.off("loading-complete", onLoadingComplete);
      EventBus.off("score-update", onScoreUpdate);
      EventBus.off("game-paused", onGamePaused);
      EventBus.off("game-resumed", onGameResumed);
      EventBus.off("game-over", onGameOver);
      EventBus.off("question-open", onQuestionOpen);
      EventBus.off("question-close", onQuestionClose);
      EventBus.off("hud-update", onHudUpdate);
    };
  }, []);

  const startGame = useCallback(() => {
    setState((s) => ({
      ...s,
      screen: "playing",
      score: 0,
      activeQuestion: null,
      area: 1,
      progresso: "0/6",
      vida: 500,
      comentario: "",
    }));
    EventBus.emit("start-game");
  }, []);

  const pauseGame = useCallback(() => {
    EventBus.emit("pause-game");
  }, []);

  const resumeGame = useCallback(() => {
    EventBus.emit("resume-game");
  }, []);

  const restartGame = useCallback(() => {
    setState((s) => ({
      ...s,
      screen: "playing",
      score: 0,
      activeQuestion: null,
      area: 1,
      progresso: "0/6",
      vida: 500,
      comentario: "",
    }));
    EventBus.emit("restart-game");
  }, []);

  const goToMenu = useCallback(() => {
    setState((s) => ({
      ...s,
      screen: "menu",
      score: 0,
      activeQuestion: null,
      vida: 500,
      comentario: "",
    }));
    EventBus.emit("go-to-menu");
  }, []);

  const answerQuestion = useCallback((id: string, answerIndex: number) => {
    EventBus.emit("question-answered", { id, answerIndex });
  }, []);

  return {
    ...state,
    startGame,
    pauseGame,
    resumeGame,
    restartGame,
    goToMenu,
    answerQuestion,
  };
}
