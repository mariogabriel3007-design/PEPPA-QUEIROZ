import * as Phaser from "phaser";
import { EventBus } from "../EventBus";

export class PreloaderScene extends Phaser.Scene {

  constructor() {
    super("PreloaderScene");
  }

  preload() {

    // EVENTOS DE LOADING
    this.load.on("progress", (value: number) => {
      EventBus.emit("loading-progress", value);
    });

    this.load.on("complete", () => {
      EventBus.emit("loading-complete");
    });

    console.log("PRELOAD RODANDO");


    // PERSONAGEM PRINCIPAL
    this.load.image("pig-main", "/imagens/pig-main-sprite.png");
    this.load.image("pig-party", "/imagens/pig-party-pack.png");


    // PERSONAGENS / NPC
    this.load.image("enemy-custom", "/imagens/IMG_3843.PNG");
    this.load.image("girl-face", "/imagens/IMG_3856.PNG");
    this.load.image("girl-companion", "/imagens/girl-companion-cartoon.png");


    // ITENS / OBJETOS
    this.load.image("leash-cute", "/imagens/pig-leash-cute.png");
    this.load.image("cube-love", "/imagens/love-cube-icon.png");


    // CENÁRIO
    this.load.image("bg-birthday", "/imagens/birthday-cube-background.png");


    // ELEMENTOS ROMÂNTICOS
    this.load.image("romantic-plane-2", "/imagens/romantic-plane-option-2.png");
    this.load.image("portal-final-romantico", "/imagens/portal-final-romantico.png");


    // UI / QUIZ
    this.load.image("romantic-question-card", "/imagens/romantic-question-card.png");
    this.load.image("quiz-option-button", "/imagens/quiz-option-button-cute.png");
    this.load.image("quiz-final-card", "/imagens/quiz-final-card-romantic.png");


    // EFEITOS
    this.load.image("fx-shock", "/imagens/effect-electric-shock.png");
    this.load.image("fx-dash-spin", "/imagens/effect-dash-spin.png");
    this.load.image("fx-kiss", "/imagens/efeito-beijo-particulas.png");
    this.load.image("fx-confetti-romantic", "/imagens/confetti-romantic-sprite.png");
    this.load.image("fx-hearts-romantic", "/imagens/hearts-romantic-icons.png");


    // DECORAÇÕES
    this.load.image("mini-cooper-banner", "/imagens/mini-cooper-celebration-banner.png");


    // FOTOS
    this.load.image("photo-1", "/imagens/img_2362.png");
    this.load.image("photo-2", "/imagens/img_7664.png");


    // CARTA / CUPOM
    this.load.image("cupom-docinho", "/imagens/cupom-vale-docinho.png");
    this.load.image("carta-final-bg", "/imagens/carta-final-scrapbook-bg.png");


    // TESTE DE IMAGEM (debug)
    this.load.image(
      "teste",
      "https://labs.phaser.io/assets/sprites/phaser3-logo.png"
    );


    // ÁUDIO
    this.load.audio("bgm-romance", "/audio/Anna_Queiroz_A_Flor_de_SP.mp3");

  }

create() {

  // Espera o React mandar iniciar o jogo
  EventBus.on("start-game", this.startGame, this);
  EventBus.emit("scene-ready", this);


  }

  shutdown() {
    // Limpa eventos ao destruir a cena
    EventBus.off("start-game", this.startGame, this);
  }

  private startGame = () => {

    if (!this.scene || !this.scene.manager) return;

    EventBus.off("start-game", this.startGame, this);
    this.scene.start("GameScene");

  };

}