import { useEffect, useRef, useState } from "react";
import { Overlay } from "./Overlay";
import { Button } from "./Button";

interface GameOverProps {
  score: number;
  title: string;
  message: string;
  showRewardBanner?: boolean;
  photoGallery?: string[];
  onRestart: () => void;
  onMainMenu: () => void;
}

export function GameOver({
  score,
  title,
  message,
  showRewardBanner,
  photoGallery = [],
  onRestart,
  onMainMenu,
}: GameOverProps) {
  const [showLetter, setShowLetter] = useState(false);
  const [kissActive, setKissActive] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);

  const kissTimeoutRef = useRef<number | null>(null);

  const showRomanticExtras = true;

  const triggerKiss = () => {
    setKissActive(true);

    if (kissTimeoutRef.current) {
      window.clearTimeout(kissTimeoutRef.current);
    }

    kissTimeoutRef.current = window.setTimeout(() => {
      setKissActive(false);
      kissTimeoutRef.current = null;
    }, 1800);

    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = "triangle";
    osc.frequency.setValueAtTime(740, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(480, ctx.currentTime + 0.18);

    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);

    osc.start();
    osc.stop(ctx.currentTime + 0.2);
  };

  const hasGallery = photoGallery.length > 0;

  const selectedPhoto =
    hasGallery ? photoGallery[photoIndex % photoGallery.length] : null;

  useEffect(() => {
    return () => {
      if (kissTimeoutRef.current) {
        window.clearTimeout(kissTimeoutRef.current);
        kissTimeoutRef.current = null;
      }
    };
  }, []);

  return (
    <Overlay className="game-over-overlay">
  <div
    style={{
      position: "absolute",
      inset: 0,
      background:
        "linear-gradient(rgba(0,0,0,0.75), rgba(0,0,0,0.85)), url(/imagens/img_2362.png) center / cover no-repeat",
      zIndex: -1,
    }}
  />

    
      <h2 className="game-over__title">{title}</h2>

      {showRewardBanner && (
        <img
          className="game-over__reward-banner"
          src="/imagens/mini-cooper-celebration-banner.png"
          alt="Banner Mini Cooper"
        />
      )}

      <p className="game-over__score">
        Cafés coletados: {score.toLocaleString()}
      </p>

      <p className="game-over__message">{message}</p>

      {showRomanticExtras && (
        <div className="romantic-ending">

          {/* CUPOM DOCINHO */}
          <img
            className="romantic-ending__coupon-image"
            src="/imagens/cupom-vale-docinho.png"
            alt="Cupom Vale 1 docinho"
          />

          {/* GALERIA DE FOTOS */}
          {hasGallery && selectedPhoto && (
            <div className="romantic-ending__gallery">
              <img
                src={selectedPhoto}
                alt={`Foto ${photoIndex + 1}`}
                className="romantic-ending__photo"
              />

              <div className="romantic-ending__gallery-controls">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    setPhotoIndex(
                      (prev) =>
                        (prev - 1 + photoGallery.length) %
                        photoGallery.length
                    )
                  }
                >
                  ◀
                </Button>

                <span className="romantic-ending__gallery-index">
                  {photoIndex + 1}/{photoGallery.length}
                </span>

                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    setPhotoIndex((prev) => (prev + 1) % photoGallery.length)
                  }
                >
                  ▶
                </Button>
              </div>
            </div>
          )}

          {/* BOTÕES ROMÂNTICOS */}
          <div className="romantic-ending__actions">
            <Button size="sm" onClick={() => setShowLetter((prev) => !prev)}>
              {showLetter ? "Fechar cartinha 💌" : "Ler cartinha 💌"}
            </Button>

            <Button size="sm" variant="secondary" onClick={triggerKiss}>
              Beijo do Mario 💋
            </Button>
          </div>

          {/* CARTA FINAL */}
          {showLetter && (
            <div
              className="romantic-ending__letter"
              style={{
                backgroundImage:
                  "url('/imagens/carta-final-scrapbook-bg.png')",
              }}
            >
              Anna, obrigada por dividir a vida comigo.  
              Que a gente siga colecionando risadas, viagens, docinhos e muito amor em cada fase.  
              Te amo! 💖
            </div>
          )}

          {/* EFEITO DO BEIJO */}
          {kissActive && (
            <div className="romantic-ending__kiss-fx">
              <img
                src="/imagens/efeito-beijo-particulas.png"
                alt="Efeito de beijo"
              />
            </div>
          )}
        </div>
      )}

      <div className="game-over__buttons">
        <Button onClick={onRestart}>Jogar de novo</Button>

        <Button onClick={onMainMenu} variant="secondary">
          Menu inicial
        </Button>
      </div>
    </Overlay>
  );
}