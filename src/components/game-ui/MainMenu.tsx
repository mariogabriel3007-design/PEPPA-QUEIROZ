import { Overlay } from "./Overlay";
import { Button } from "./Button";

interface MainMenuProps {
  onPlay: () => void;
}

export function MainMenu({ onPlay }: MainMenuProps) {
  return (
    <Overlay>
      <div className="menu">
        <div className="menu-border-decor" aria-hidden>
          <div className="menu-border-decor__column menu-border-decor__column--left">
            <span className="decor-card">🐷</span>
            <span className="decor-card">☕</span>
            <span className="decor-card">🧊</span>
          </div>
          <div className="menu-border-decor__column menu-border-decor__column--right">
            <span className="decor-card">🧊</span>
            <span className="decor-card">🐷</span>
            <span className="decor-card">☕</span>
          </div>
        </div>
        <div className="menu-bg" aria-hidden>
          <span className="menu-bg__item menu-bg__item--pig">🐷</span>
          <span className="menu-bg__item menu-bg__item--pig-2">🐷</span>
          <span className="menu-bg__item menu-bg__item--pig-3">🐷</span>
          <span className="menu-bg__item menu-bg__item--pig-4">🐷</span>
          <span className="menu-bg__item menu-bg__item--cube">🧊</span>
          <span className="menu-bg__item menu-bg__item--cake">🎂</span>
          <span className="menu-bg__item menu-bg__item--heart">💖</span>
          <span className="menu-bg__item menu-bg__item--spark">✨</span>
        </div>
        <h1 className="menu__title">Festa da Peppa Queiroz 🐷</h1>
        <p className="menu__subtitle">
          Um joguinho feito com carinho do seu amor para desejar um Feliz
          Aniversário para minha princesa Anna Queiroz. Que sua festa seja cheia
          de porquinhos, amor, risadas e momentos inesquecíveis.
        </p>
        <p className="menu__hint">
          Toque e arraste na tela para mover o porquinho. Colete cafés e responda
          as perguntas surpresa 💖
        </p>
        <div className="menu__buttons">
          <Button onClick={onPlay}>Começar surpresa</Button>
        </div>
      </div>
    </Overlay>
  );
}
