import { useEffect, useRef, useState } from "react";
import { PhaserGame, GameRef } from "./game/PhaserGame";
import { useGameState } from "./game/useGameState";
import {
  HUD,
  PauseMenu,
  GameOver,
  QuestionOverlay,
} from "./components/game-ui";

export default function App() {
  const gameRef = useRef<GameRef>(null);
  const startupVideoRef = useRef<HTMLVideoElement | null>(null);

  const [showStartupVideo, setShowStartupVideo] = useState(true);
  const [showIntroVideo, setShowIntroVideo] = useState(false);
  const [videoEnded, setVideoEnded] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const {
    screen,
    score,
    finalScore,
    finalTitle,
    finalMessage,
    activeQuestion,
    area,
    progresso,
    vida,
    comentario,
    startGame,
    pauseGame,
    resumeGame,
    restartGame,
    goToMenu,
    answerQuestion,
  } = useGameState();

  const startupVideoSrc =
    "https://res.cloudinary.com/ddm2m8luy/video/upload/f_mp4,q_auto/v1772937716/Festa_da_pepa_queiroz_logo_delpmaspu__nhk8gw.mp4";

  const introVideoSrc =
    "https://res.cloudinary.com/ddm2m8luy/video/upload/v1772756615/copy_88580AEF-A17E-473E-BE8F-2114BB7AAE74_a3f0qz.mov";

  // Função para desbloquear áudio em dispositivos móveis
  useEffect(() => {
    let unlocked = false;
    const unlockAudio = () => {
      if (unlocked) return;
      unlocked = true;
      const startupVideo = startupVideoRef.current;
      if (startupVideo) {
        startupVideo.muted = false;
        startupVideo.volume = 1;
        startupVideo.play().catch(() => {});
      }
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
    };
    window.addEventListener("pointerdown", unlockAudio);
    window.addEventListener("keydown", unlockAudio);
    return () => {
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
    };
  }, []);

  // Inicia o vídeo intro e prepara o jogo
  const openIntroThenStart = () => {
    setVideoEnded(false);
    setShowIntroVideo(true);
  };

  const startAfterVideo = () => {
    setShowIntroVideo(false);
    setShowMenu(false);
    startGame();
  };

  const handlePause = () => {
    pauseGame();
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleAnswer = (answerIndex: number) => {
    if (activeQuestion) {
      answerQuestion(activeQuestion.id, answerIndex);
    }
  };

  return (
    <div
      className="app-container"
      style={{ width: "100vw", height: "100vh", overflow: "hidden" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Pacifico&family=Quicksand:wght@400;600&display=swap');
        @keyframes float {0%{transform:translateY(0px) rotate(0deg);}50%{transform:translateY(-20px) rotate(5deg);}100%{transform:translateY(0px) rotate(0deg);}}
        @keyframes bubble {0%{transform:translateY(40px);opacity:0;}50%{opacity:1;}100%{transform:translateY(-120px);opacity:0;}}
        @keyframes pulseButton {0%{transform:scale(1);box-shadow:0 0 0px rgba(255,150,180,0);}50%{transform:scale(1.08);box-shadow:0 0 20px rgba(255,160,200,0.7);}100%{transform:scale(1);box-shadow:0 0 0px rgba(255,150,180,0);}}
      `}</style>

      {/* Container vertical 16:9 centralizado */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#000",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "720px",
            aspectRatio: "9/16",
            position: "relative",
            backgroundColor: "#000",
          }}
        >
          {/* Jogo Phaser */}
          <PhaserGame ref={gameRef} />

          {/* VINHETA INICIAL */}
          {showStartupVideo && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                zIndex: 1000,
                backgroundColor: "#000",
              }}
            >
              <video
                ref={startupVideoRef}
                src={startupVideoSrc}
                preload="auto"
                autoPlay
                muted
                playsInline
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                onEnded={() => {
                  setShowStartupVideo(false);
                  setShowMenu(true);
                }}
              />
            </div>
          )}

{/* MODAL CENTRAL COM VÍDEO */}
{screen === "menu" && showIntroVideo && (
  <>
    {/* Overlay do fundo, escurecendo menu e emojis */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.65)",
        zIndex: 1500,
      }}
    />

    {/* Modal central */}
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        zIndex: 2000,
        width: "90%",
        maxWidth: "360px",       // largura fixa
        aspectRatio: "9/16",     // mantém proporção vertical
        backgroundColor: "#6a4bcf",
        borderRadius: "16px",
        padding: "0.8rem",
        boxShadow: "0 8px 20px rgba(0,0,0,0.5)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* Título */}
      <h3
        style={{
          color: "#fff",
          fontSize: "1.2rem",
          textAlign: "center",
          margin: 0,
          marginBottom: "0.5rem",
        }}
      >
        Uma surpresa antes do minigame 💖
      </h3>

      {/* Vídeo */}
      <div
        style={{
          flexGrow: 1,
          width: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <video
          src={introVideoSrc}
          autoPlay
          playsInline
          controls
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            borderRadius: "8px",
          }}
          onEnded={startAfterVideo}
        />
      </div>

      {/* Botões */}
      <div
        style={{
          marginTop: "0.5rem",
          display: "flex",
          gap: "0.5rem",
          width: "100%",
          justifyContent: "space-between",
        }}
      >
        <button
          onClick={startAfterVideo}
          style={{
            flex: 1,
            padding: "0.5rem",
            borderRadius: "8px",
            backgroundColor: "#fff",
            color: "#000",
            fontWeight: 600,
          }}
        >
          Pular vídeo
        </button>
        <button
          onClick={startAfterVideo}
          style={{
            flex: 1,
            padding: "0.5rem",
            borderRadius: "8px",
            backgroundColor: "#fff",
            color: "#000",
            fontWeight: 600,
          }}
        >
          Começar agora
        </button>
      </div>
    </div>
  </>
)}
  {/* MENU */}
{screen === "menu" && showMenu && !showIntroVideo && (
  <div
    style={{
      position: "absolute",
      inset: 0,
      backgroundImage: 'url("/imagens/img_7664.png")',
      backgroundSize: "cover",
      backgroundPosition: "center",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      flexDirection: "column",
    }}
  >
    {/* Overlay escuro */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.65)",
      }}
    />
    <div
      style={{
        position: "relative",
        textAlign: "center",
        width: "90%",
        color: "#fff",
        zIndex: 5,
      }}
    >
      {/* Título com emojis */}
      <h1
        style={{
          fontSize: "2.3rem",
          color: "#FF9FB8",
          fontFamily: "Pacifico, cursive",
          textShadow: "2px 2px 8px rgba(0,0,0,0.6)",
          marginBottom: "0.6rem",
        }}
      >
        🐷 Festa da Peppa Queiroz 🐷
      </h1>
      <p> Um joguinho feito com carinho do seu amor para desejar um Feliz Aniversário para minha princesa Anna Queiroz. Que sua festa seja cheia de porquinhos, amor, risadas e momentos inesquecíveis.
      .</p>

      {/* Botão com animação pulseButton */}
      <button
        onClick={openIntroThenStart}
        style={{
          padding: "0.8rem 1.6rem",
          fontSize: "1.2rem",
          fontFamily: "Quicksand, sans-serif",
          color: "#fff",
          backgroundColor: "#FF9FB8",
          border: "none",
          borderRadius: "12px",
          cursor: "pointer",
          marginTop: "1rem",
          animation: "pulseButton 2s infinite",
          boxShadow: "0 0 0px rgba(255,150,180,0)",
        }}
      >
        Começar surpresa
      </button>

      {/* Bolhas animadas (opcional) */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: "10%",
          width: "80%",
          height: "100%",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            width: "20px",
            height: "20px",
            backgroundColor: "rgba(255,200,220,0.6)",
            borderRadius: "50%",
            position: "absolute",
            bottom: "-20px",
            left: "30%",
            animation: "bubble 5s infinite",
          }}
        />
        <div
          style={{
            width: "15px",
            height: "15px",
            backgroundColor: "rgba(255,180,200,0.5)",
            borderRadius: "50%",
            position: "absolute",
            bottom: "-15px",
            left: "60%",
            animation: "bubble 6s infinite",
          }}
        />
      </div>
    </div>
  </div>
)}
    {/* HUD / GAME */}
          {screen === "playing" && (
            <HUD
              score={score}
              area={area}
              progresso={progresso}
              vida={vida}
              comentario={comentario}
              onPause={handlePause}
              onToggleFullscreen={handleToggleFullscreen}
            />
          )}

          {/* PAUSE */}
          {screen === "paused" && (
            <PauseMenu onResume={resumeGame} onMainMenu={goToMenu} />
          )}

          {/* GAME OVER */}
          {screen === "gameover" && (
            <GameOver
              score={finalScore}
              title={finalTitle}
              message={finalMessage}
              onRestart={restartGame}
              onMainMenu={goToMenu}
            />
          )}

          {/* PERGUNTAS */}
          {activeQuestion && screen === "playing" && (
            <QuestionOverlay
              pergunta={activeQuestion.pergunta}
              opcoes={activeQuestion.opcoes}
              area={area}
              isFinalQuestion={activeQuestion.isFinalQuestion ?? false}
              headline={activeQuestion.headline}
              backgroundImage="images/romantic-question-card.png"
              onAnswer={handleAnswer}
            />
          )}
        </div>
      </div>
    </div>
  );
}