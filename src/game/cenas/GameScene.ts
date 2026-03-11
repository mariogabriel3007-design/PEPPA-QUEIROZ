import * as Phaser from "phaser";
import { EventBus } from "../EventBus";
import TouchOverlay from "../../components/game-ui/TouchOverlay";
import { connectPhaserInput } from "../../components/game-ui/useGameInput";

interface PerguntaRelacionamento {
  id: string;
  pergunta: string;
  opcoes: string[];
  correta: number;
  headline?: string;
}

interface EnemyData {
  stunnedUntil?: number;
}

interface HoleRange {
  start: number;
  end: number;
}

export class GameScene extends Phaser.Scene {
  private readonly AREA_COUNT = 10;
  private readonly AREA_WIDTH = 1020;
  private readonly QUESTION_AREAS = [1, 3, 5, 7, 9];
  private readonly MAX_DAMAGE = 500;

  private score = 0;
  private damageTaken = 0;
  private isPaused = false;
  private questionOpen = false;
  private gameEnded = false;

  private player!: Phaser.Physics.Arcade.Sprite;
  private pigFace!: Phaser.GameObjects.Text;
  private companion!: Phaser.GameObjects.Container;
  private companionFace!: Phaser.GameObjects.Image;
  private leashGraphics!: Phaser.GameObjects.Graphics;
  private leashIcon!: Phaser.GameObjects.Image;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private pointerDown = false;
  private touchPointerId: number | null = null;
  private touchMoveDir: -1 | 0 | 1 = 0;
  private targetX = 180;
  private jumpPressed = false;
  private facingDir: 1 | -1 = 1;
  private jumpAttackArmed = false;
  private wasGrounded = false;
  private dashEndsAt = 0;
  private spinEndsAt = 0;
  private abilityCooldowns = {
    shock: 0,
    dash: 0,
    spin: 0,
  };

  private cubes!: Phaser.Physics.Arcade.Group;
  private enemies!: Phaser.Physics.Arcade.Group;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private enemyPlatforms!: Phaser.Physics.Arcade.StaticGroup;
  private holeRanges: HoleRange[] = [];
  private enemySpawnEvent?: Phaser.Time.TimerEvent;

  private area = 1;
  private perguntasRespondidas = 0;
  private cubeCounter = 0;
  private askedAreas = new Set<number>();
  private bgm?: Phaser.Sound.BaseSound;
  private htmlBgm?: HTMLAudioElement;
private secondaryBgm?: HTMLAudioElement;
private switchedToSecondary = false;
private gameInput?: ReturnType<typeof connectPhaserInput>;
private firePressedLast = false;
  private totalDistance = 0;
  private lastXForDistance = 180;
  private nextQuestionDistance = 1200;
  private keys?: {
    shock: Phaser.Input.Keyboard.Key;
    dash: Phaser.Input.Keyboard.Key;
    spin: Phaser.Input.Keyboard.Key;
  };
  private skyPlaneEvent?: Phaser.Time.TimerEvent;
  private finalPortal?: Phaser.GameObjects.Container;
  private finalPortalTriggered = false;
  private finalPortalHintShown = false;

  private readonly romanticSkyMessages = [
    "Anna Queiroz, eu te amo ❤️",
    "Feliz aniversário, Anna!",
    "Mario ama você!",
    "Você é meu maior presente",
    "Para sempre nós dois",
  ];

  private readonly perguntas: PerguntaRelacionamento[] = [
    {
      id: "momento-engracado",
      pergunta: "Qual foi o momento mais engraçado do nosso relacionamento?",
      opcoes: [
        "Nosso jeito tímido de se aproximar no começo",
        "Quando rimos sem parar de coisas aleatórias",
        "Quando ficamos sem saber o que falar um para o outro",
      ],
      correta: 0,
    },
    {
      id: "comida-favorita",
      pergunta: "Qual comida nós mais gostamos de comer juntos?",
      opcoes: [
        "Pizza",
        "Sorvetinho",
        "Hambúrguer",
      ],
      correta: 1,
    },
    {
      id: "anna-combina",
      pergunta: "Qual dessas coisas mais combina com a Anna?",
      opcoes: [
        "Dormir bastante",
        "Acordar super cedo todos os dias",
        "Fazer exercícios o dia inteiro",
      ],
      correta: 0,
    },
    {
      id: "fase-dificil",
      pergunta: "Se nosso relacionamento fosse um jogo, qual fase teria sido mais difícil?",
      opcoes: [
        "Aprender a ter paciência um com o outro",
        "Decidir o que comer juntos",
        "O começo, quando ainda estávamos nos conhecendo",
      ],
      correta: 2,
    },
    {
      id: "quem-manda",
      pergunta: "Quem manda no relacionamento?",
      opcoes: [
        "Mario",
        "Gabriel",
        "O Rei Foda Mario Gabriel",
      ],
      correta: 2,
    },
    {
      id: "final-fisica",
      headline: "Pergunta final valendo um Mini Cooper 🚗",
      pergunta:
        "Na física estatística existe uma fórmula pouco conhecida chamada Distribuição de Maxwell-Boltzmann para velocidades moleculares. f(v) = 4π ( m / 2πkT )^(3/2) v² e^(−mv² / 2kT). Essa equação descreve principalmente qual fenômeno?",
      opcoes: [
        "A distribuição das velocidades das moléculas em um gás ideal",
        "A propagação de ondas eletromagnéticas no vácuo",
        "A expansão acelerada do universo",
      ],
      correta: 0,
    },
  ];

  constructor() {
    super("GameScene");
  }

 private gameStarted = false;

create() {

  // Inicializa o jogo normalmente
  this.resetState();
  this.createTextures();
  this.setupWorld();
  this.setupPlayer();
  this.setupCompanion();
  this.setupInput();
  this.setupEvents();
  this.spawnCubes(48);
  this.spawnEnemies(12);

  this.startEnemySpawner();
  this.startRomanticSkyEvent();

  this.emitHud("Bem-vinda, Anna! Vamos passear nesse mundo de cubos.");

// ==========================================
// BOTÃO DE MÚSICA (MUTE)
// ==========================================

const musicButton = this.add.text(
  this.scale.width - 40,
  140, 
  "🔊",
  {
    fontSize: "26px"
  }
);

musicButton.setOrigin(0.5);
musicButton.setScrollFactor(0);
musicButton.setDepth(1000);
musicButton.setInteractive({ useHandCursor: true });

musicButton.on("pointerdown", () => {

  if (this.sound.mute) {

    this.sound.mute = false;
    musicButton.setText("🔊");

  } else {

    this.sound.mute = true;
    musicButton.setText("🔇");

  }

});



  // ==========================================
// 🎵 MÚSICA DE FUNDO (começa após 3 segundos)
// ==========================================

this.time.delayedCall(3000, () => {

  let music = this.sound.get("bgm-romance");

  if (!music) {
    music = this.sound.add("bgm-romance", {
      volume: 0.55,
      loop: true
    });
  }

  if (!music.isPlaying) {
    music.play();
  }

});


}  update() {
    if (this.isPaused || this.questionOpen || this.gameEnded) return;
    this.updateMovement();
    this.updateAbilityState();
    this.updateEnemiesState();
    this.updateCompanion();
    this.checkHoleDefeat();
    this.updateCurrentArea();
    this.checkFinalPortalTrigger();
    this.pigFace.setPosition(this.player.x, this.player.y - 2);
  }

  shutdown() {
    EventBus.off("pause-game", this.handlePause, this);
    EventBus.off("resume-game", this.handleResume, this);
    EventBus.off("restart-game", this.handleRestart, this);
    EventBus.off("go-to-menu", this.handleGoToMenu, this);
    EventBus.off("question-answered", this.handleQuestionAnswered, this);
    if (this.bgm) {
      this.bgm.stop();
      this.bgm.destroy();
      this.bgm = undefined;
    }
    if (this.htmlBgm) {
      this.htmlBgm.pause();
      this.htmlBgm.currentTime = 0;
      this.htmlBgm = undefined;
    }
    if (this.secondaryBgm) {
      this.secondaryBgm.pause();
      this.secondaryBgm.currentTime = 0;
      this.secondaryBgm = undefined;
    }
    this.switchedToSecondary = false;
    this.enemySpawnEvent?.destroy();
    this.enemySpawnEvent = undefined;
    this.skyPlaneEvent?.destroy();
    this.skyPlaneEvent = undefined;
    this.leashGraphics?.destroy();
    this.leashIcon?.destroy();
    this.companion?.destroy();
    this.finalPortal?.destroy(true);
    this.finalPortal = undefined;
  }

  private resetState() {
    this.score = 0;
    this.damageTaken = 0;
    this.isPaused = false;
    this.questionOpen = false;
    this.gameEnded = false;
    this.area = 1;
    this.perguntasRespondidas = 0;
    this.cubeCounter = 0;
    this.askedAreas = new Set<number>();
    this.pointerDown = false;
    this.touchPointerId = null;
    this.touchMoveDir = 0;
    this.jumpPressed = false;
    this.targetX = 180;
    this.facingDir = 1;
    this.jumpAttackArmed = false;
    this.wasGrounded = false;
    this.dashEndsAt = 0;
    this.spinEndsAt = 0;
    this.abilityCooldowns = { shock: 0, dash: 0, spin: 0 };
    this.holeRanges = [];
    this.enemySpawnEvent?.destroy();
    this.enemySpawnEvent = undefined;
    this.skyPlaneEvent?.destroy();
    this.skyPlaneEvent = undefined;
    this.firePressedLast = false;
    this.totalDistance = 0;
    this.lastXForDistance = 180;
    this.nextQuestionDistance = 1200;
    this.switchedToSecondary = false;
    this.finalPortalTriggered = false;
    this.finalPortalHintShown = false;
    this.finalPortal?.destroy(true);
    this.finalPortal = undefined;
  }

  private createTextures() {
    if (!this.textures.exists("pig-main")) return;

    if (!this.textures.exists("coffee-item")) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffffff, 1);
      g.fillRoundedRect(2, 10, 28, 20, 7);
      g.fillStyle(0x7a4a26, 1);
      g.fillRoundedRect(5, 14, 22, 12, 5);
      g.lineStyle(3, 0xffffff, 1);
      g.strokeCircle(30, 20, 5);
      g.fillStyle(0xffd37a, 1);
      g.fillRect(0, 30, 34, 4);
      g.generateTexture("coffee-item", 34, 34);
      g.destroy();
    }

    if (!this.textures.exists("gate-cube")) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x7130c8, 1);
      g.fillRoundedRect(0, 0, 42, 140, 8);
      g.fillStyle(0xa76ef5, 1);
      g.fillRect(5, 10, 32, 16);
      g.generateTexture("gate-cube", 42, 140);
      g.destroy();
    }
  }

  private setupWorld() {
    const worldWidth = this.AREA_COUNT * this.AREA_WIDTH;
    const worldHeight = 1280;
    this.physics.world.setBounds(0, 0, worldWidth, worldHeight);
    this.cameras.main.setBounds(0, 0, worldWidth, worldHeight);
    this.cameras.main.setBackgroundColor("#87e0ff");

    const areaColors = [0xffd7f0, 0xd5f8ff, 0xfff3b5, 0xe4ffce, 0xffdfcf];
    for (let i = 0; i < this.AREA_COUNT; i += 1) {
      this.add
        .image(this.AREA_WIDTH / 2 + i * this.AREA_WIDTH, 640, "bg-birthday")
        .setDisplaySize(this.AREA_WIDTH, 1280)
        .setAlpha(0.35);
      this.add.rectangle(
        this.AREA_WIDTH / 2 + i * this.AREA_WIDTH,
        640,
        this.AREA_WIDTH,
        1280,
        areaColors[i % areaColors.length],
        0.44,
      );
      this.add
        .text(22 + i * this.AREA_WIDTH, 110, `Área ${i + 1}`, {
          fontSize: "36px",
          color: "#5a276b",
          fontStyle: "bold",
        })
        .setAlpha(0.6);
    }

    this.platforms = this.physics.add.staticGroup();
    this.enemyPlatforms = this.physics.add.staticGroup();
    this.holeRanges = [2, 4, 6, 8].map((areaNum, idx) => {
      const centerX = (areaNum - 1) * this.AREA_WIDTH + 640 + idx * 20;
      return { start: centerX - 72, end: centerX + 72 };
    });

    for (let i = 0; i < worldWidth; i += 40) {
      const enemyTile = this.add.rectangle(i + 20, 1210, 40, 40, 0x000000, 0.001);
      this.physics.add.existing(enemyTile, true);
      this.enemyPlatforms.add(enemyTile as unknown as Phaser.Physics.Arcade.Sprite);

      const isHole = this.holeRanges.some((hole) => i + 20 > hole.start && i + 20 < hole.end);
      if (isHole) continue;
      const tile = this.add.rectangle(i + 20, 1210, 40, 40, 0xb56dff).setStrokeStyle(2, 0xff7ac8);
      this.physics.add.existing(tile, true);
      this.platforms.add(tile as unknown as Phaser.Physics.Arcade.Sprite);
    }

    this.holeRanges.forEach((hole) => {
      const center = (hole.start + hole.end) / 2;
      this.add.ellipse(center, 1220, 170, 56, 0x4e2a69, 0.92).setDepth(1).setStrokeStyle(4, 0xffa6d6);
      this.add.ellipse(center, 1222, 116, 24, 0x2f173f, 0.88).setDepth(1);
      this.add.text(center, 1186, "⚠️", { fontSize: "24px" }).setOrigin(0.5).setAlpha(0.75);
    });

    this.createFinalPortal(worldWidth);

  }

  private createFinalPortal(worldWidth: number) {
    const portalX = worldWidth - 135;
    const portalY = 1108;
    const glow = this.add.ellipse(0, 0, 150, 230, 0xff9fea, 0.2).setStrokeStyle(4, 0xffd5f4, 0.7);
    const portalSprite = this.add
      .image(0, 0, "portal-final-romantico")
      .setDisplaySize(112, 156)
      .setAlpha(0.95);
    const spark = this.add.text(0, -84, "✨", { fontSize: "24px" }).setOrigin(0.5);
    const label = this.add
      .text(0, 114, "Portal Final", {
        fontSize: "16px",
        color: "#ffe7f7",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    this.finalPortal = this.add.container(portalX, portalY, [glow, portalSprite, spark, label]).setDepth(9);

    this.tweens.add({
      targets: [glow, portalSprite],
      scaleX: 1.08,
      scaleY: 1.06,
      yoyo: true,
      repeat: -1,
      duration: 980,
      ease: "Sine.easeInOut",
    });

    this.tweens.add({
      targets: spark,
      y: "-=10",
      yoyo: true,
      duration: 700,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
  }

  private setupPlayer() {
    this.player = this.physics.add.sprite(180, 1130, "pig-main");
    this.player.setDisplaySize(64, 64);
    this.player.setCollideWorldBounds(true);
    this.player.setDragX(700);
    this.player.setMaxVelocity(360, 800);
    this.player.setBounce(0.04);

    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);

    this.pigFace = this.add.text(this.player.x, this.player.y - 2, "🐷", {
      fontSize: "22px",
    });
    this.pigFace.setOrigin(0.5);

    this.physics.add.collider(this.player, this.platforms);
  }

  private setupCompanion() {
    const body = this.add.image(0, 0, "girl-companion").setDisplaySize(76, 108);
    const faceFrame = this.add.circle(0, -42, 40, 0xffffff, 0.95).setStrokeStyle(4, 0xf6bad7);
    this.companionFace = this.add.image(0, -42, "girl-face").setDisplaySize(84, 84);
    const bow = this.add.text(0, -90, "🎀", { fontSize: "18px" }).setOrigin(0.5);

    this.companion = this.add.container(this.player.x - 86, this.player.y + 4, [
      body,
      faceFrame,
      this.companionFace,
      bow,
    ]);
    this.companion.setDepth(12);

    this.leashGraphics = this.add.graphics().setDepth(11);
    this.leashIcon = this.add.image(this.player.x - 30, this.player.y, "leash-cute").setDisplaySize(30, 22).setDepth(13);
  }

  private updateCompanion() {
    if (!this.companion || !this.leashGraphics) return;

    const followDistance = 74;
    const targetX = this.player.x - this.facingDir * followDistance;
    const targetY = this.player.y + 6;
    this.companion.x = Phaser.Math.Linear(this.companion.x, targetX, 0.1);
    this.companion.y = Phaser.Math.Linear(this.companion.y, targetY, 0.11);
    this.companion.setScale(1.08);

    this.leashGraphics.clear();
    this.leashGraphics.lineStyle(3, 0xff7ab8, 0.95);
    const handX = this.companion.x + this.facingDir * 18;
    const handY = this.companion.y - 2;
    const pigCollarX = this.player.x - this.facingDir * 18;
    const pigCollarY = this.player.y + 2;
    const midX = (handX + pigCollarX) / 2;
    const midY = Math.min(handY, pigCollarY) - 10;

    this.leashGraphics.beginPath();
    this.leashGraphics.moveTo(handX, handY);
    this.leashGraphics.lineBetween(handX, handY, midX, midY);
    this.leashGraphics.lineBetween(midX, midY, pigCollarX, pigCollarY);
    this.leashGraphics.strokePath();

    this.leashIcon.setPosition(midX, midY + 2);
    this.leashIcon.setRotation(Math.atan2(pigCollarY - handY, pigCollarX - handX));
  }

  private setupInput() {
    this.cursors = this.input.keyboard?.createCursorKeys();
    this.input.addPointer(2);

    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      this.pointerDown = true;
      const worldPoint = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.targetX = worldPoint.x;

      if (this.isTouchPointer(pointer)) {
        this.touchPointerId = pointer.id;
        if (pointer.x < this.cameras.main.width * 0.42) {
          this.touchMoveDir = -1;
        } else if (pointer.x > this.cameras.main.width * 0.58) {
          this.touchMoveDir = 1;
        } else {
          this.touchMoveDir = 0;
        }
      }

      if (worldPoint.y < this.player.y - 40) {
        this.tryJump();
      }
    });
    this.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
      if (!this.pointerDown) return;
      const worldPoint = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.targetX = worldPoint.x;

      if (this.isTouchPointer(pointer) && this.touchPointerId === pointer.id) {
        if (pointer.x < this.cameras.main.width * 0.42) {
          this.touchMoveDir = -1;
        } else if (pointer.x > this.cameras.main.width * 0.58) {
          this.touchMoveDir = 1;
        } else {
          this.touchMoveDir = 0;
        }
      }
    });
    this.input.on("pointerup", (pointer: Phaser.Input.Pointer) => {
      this.pointerDown = false;
      if (this.touchPointerId === pointer.id) {
        this.touchPointerId = null;
      }
      this.touchMoveDir = 0;
    });
    this.input.on("pointerupoutside", () => {
      this.pointerDown = false;
      this.touchPointerId = null;
      this.touchMoveDir = 0;
    });

    this.input.keyboard?.on("keydown-UP", () => this.tryJump());
    this.input.keyboard?.on("keydown-SPACE", () => this.tryJump());

    this.gameInput = connectPhaserInput(this);

    this.keys = this.input.keyboard?.addKeys({
      shock: Phaser.Input.Keyboard.KeyCodes.E,
      dash: Phaser.Input.Keyboard.KeyCodes.SHIFT,
      spin: Phaser.Input.Keyboard.KeyCodes.Q,
    }) as {
      shock: Phaser.Input.Keyboard.Key;
      dash: Phaser.Input.Keyboard.Key;
      spin: Phaser.Input.Keyboard.Key;
    };

    this.createAbilityButtons();
  }

  private setupEvents() {
    EventBus.on("pause-game", this.handlePause, this);
    EventBus.on("resume-game", this.handleResume, this);
    EventBus.on("restart-game", this.handleRestart, this);
    EventBus.on("go-to-menu", this.handleGoToMenu, this);
    EventBus.on("question-answered", this.handleQuestionAnswered, this);
  }

  private updateMovement() {
    const now = this.time.now;
    if (this.dashEndsAt > now) {
      this.player.setVelocityX(this.facingDir * 480);
      return;
    }

    let velocityX = 0;
    const axisX = this.gameInput?.axis.x ?? 0;
    if (Math.abs(axisX) > 0.12) {
      velocityX = axisX * 220;
    } else if (this.touchMoveDir !== 0) {
      velocityX = this.touchMoveDir * 220;
    } else if (this.gameInput?.left || this.cursors?.left.isDown) {
      velocityX = -220;
    } else if (this.gameInput?.right || this.cursors?.right.isDown) {
      velocityX = 220;
    } else if (this.pointerDown) {
      const dx = this.targetX - this.player.x;
      if (Math.abs(dx) > 16) velocityX = Math.sign(dx) * 195;
    }
    this.player.setVelocityX(velocityX);
    if (velocityX > 0) this.facingDir = 1;
    if (velocityX < 0) this.facingDir = -1;

    if ((this.cursors?.up.isDown || this.gameInput?.jump) && !this.jumpPressed) {
      this.tryJump();
      this.jumpPressed = true;
    }
    if (!this.cursors?.up.isDown && !this.gameInput?.jump) {
      this.jumpPressed = false;
    }

    this.totalDistance += Math.abs(this.player.x - this.lastXForDistance);
    this.lastXForDistance = this.player.x;
  }

  private tryJump() {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    if (body.blocked.down || body.touching.down) {
      this.player.setVelocityY(-520);
      this.jumpAttackArmed = true;
      this.playSfx("jump");
    }
  }

  private createAbilityButtons() {
    const buttons = [
      { x: 610, y: 1110, label: "⚡", action: () => this.triggerShock(), color: 0xffef8c },
      { x: 670, y: 1190, label: "💨", action: () => this.triggerDash(), color: 0x9be7ff },
      { x: 550, y: 1190, label: "🌀", action: () => this.triggerSpin(), color: 0xffb7f0 },
    ];

    buttons.forEach((btn) => {
      const circle = this.add.circle(btn.x, btn.y, 32, btn.color, 0.78).setScrollFactor(0).setDepth(60);
      const label = this.add
        .text(btn.x, btn.y, btn.label, { fontSize: "28px" })
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setDepth(61);

      circle.setInteractive({ useHandCursor: true });
      circle.on("pointerdown", btn.action);

      this.tweens.add({
        targets: [circle, label],
        y: "-=8",
        yoyo: true,
        duration: 900,
        repeat: -1,
      });
    });
  }

  private triggerShock() {
    const now = this.time.now;
    if (now < this.abilityCooldowns.shock) return;
    this.abilityCooldowns.shock = now + 2800;

    this.playSfx("hit");
    const fx = this.add.image(this.player.x, this.player.y, "fx-shock").setDepth(31).setScale(0.2).setAlpha(0.9);
    this.tweens.add({
      targets: fx,
      scale: 0.8,
      alpha: 0,
      duration: 320,
      onComplete: () => fx.destroy(),
    });
    const ring = this.add.circle(this.player.x, this.player.y, 10, 0x9cf4ff, 0.3).setDepth(30);
    this.tweens.add({
      targets: ring,
      radius: 180,
      alpha: 0,
      duration: 300,
      onComplete: () => ring.destroy(),
    });

    this.enemies.children.iterate((child) => {
      const enemy = child as Phaser.Physics.Arcade.Sprite;
      if (!enemy.active) return true;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, enemy.x, enemy.y);
      if (d <= 180) {
        const data = (enemy.getData("ability") as EnemyData | undefined) ?? {};
        data.stunnedUntil = now + 1200;
        enemy.setData("ability", data);
        enemy.setTint(0xbef7ff);
      }
      return true;
    });
  }

  private triggerDash() {
    const now = this.time.now;
    if (now < this.abilityCooldowns.dash) return;
    this.abilityCooldowns.dash = now + 1700;
    this.dashEndsAt = now + 220;
    this.playSfx("jump");
    this.emitHud("Turbo do porquinho ativado! 💨");
    const fx = this.add
      .image(this.player.x - this.facingDir * 26, this.player.y + 2, "fx-dash-spin")
      .setDepth(18)
      .setScale(0.22)
      .setAlpha(0.72)
      .setFlipX(this.facingDir < 0);
    this.tweens.add({
      targets: fx,
      x: fx.x - this.facingDir * 80,
      alpha: 0,
      duration: 240,
      onComplete: () => fx.destroy(),
    });

    this.enemies.children.iterate((child) => {
      const enemy = child as Phaser.Physics.Arcade.Sprite;
      if (!enemy.active) return true;
      const dx = enemy.x - this.player.x;
      const dy = Math.abs(enemy.y - this.player.y);
      if (Math.sign(dx) === this.facingDir && Math.abs(dx) < 160 && dy < 90) {
        this.defeatEnemy(enemy, 10);
      }
      return true;
    });
  }

  private triggerSpin() {
    const now = this.time.now;
    if (now < this.abilityCooldowns.spin) return;
    this.abilityCooldowns.spin = now + 2400;
    this.spinEndsAt = now + 480;
    this.playSfx("answer");
    this.emitHud("Ataque rodopiante! 🌀");
    const fx = this.add.image(this.player.x, this.player.y, "fx-dash-spin").setDepth(19).setScale(0.18).setAlpha(0.65);
    this.tweens.add({
      targets: fx,
      angle: 360,
      scale: 0.36,
      alpha: 0,
      duration: 460,
      onComplete: () => fx.destroy(),
    });
  }

  private updateAbilityState() {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const grounded = body.blocked.down || body.touching.down;

    if (this.keys) {
      if (Phaser.Input.Keyboard.JustDown(this.keys.shock)) this.triggerShock();
      if (Phaser.Input.Keyboard.JustDown(this.keys.dash)) this.triggerDash();
      if (Phaser.Input.Keyboard.JustDown(this.keys.spin)) this.triggerSpin();
    }

    if (this.gameInput?.fire && !this.firePressedLast) this.triggerShock();
    this.firePressedLast = Boolean(this.gameInput?.fire);

    if (this.gameInput?.pause) this.handlePause();

    if (this.spinEndsAt > this.time.now) {
      this.player.angle += 16;
      this.enemies.children.iterate((child) => {
        const enemy = child as Phaser.Physics.Arcade.Sprite;
        if (!enemy.active) return true;
        const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, enemy.x, enemy.y);
        if (d < 86) this.defeatEnemy(enemy, 8);
        return true;
      });
    } else {
      this.player.setAngle(0);
    }

    if (!this.wasGrounded && grounded && this.jumpAttackArmed) {
      this.jumpAttackArmed = false;
      const wave = this.add.circle(this.player.x, this.player.y + 26, 12, 0xffffff, 0.3).setDepth(20);
      this.tweens.add({
        targets: wave,
        radius: 120,
        alpha: 0,
        duration: 240,
        onComplete: () => wave.destroy(),
      });
      this.enemies.children.iterate((child) => {
        const enemy = child as Phaser.Physics.Arcade.Sprite;
        if (!enemy.active) return true;
        const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, enemy.x, enemy.y);
        if (d < 120) this.defeatEnemy(enemy, 12);
        return true;
      });
    }

    this.wasGrounded = grounded;
  }

  private updateEnemiesState() {
    const now = this.time.now;
    this.enemies.children.iterate((child) => {
      const enemy = child as Phaser.Physics.Arcade.Sprite;
      if (!enemy.active) return true;
      const data = enemy.getData("ability") as EnemyData | undefined;
      if (data?.stunnedUntil && data.stunnedUntil > now) {
        enemy.setVelocityX(0);
      } else {
        if (enemy.tintTopLeft !== 0xffffff) enemy.clearTint();
        const enemyBody = enemy.body as Phaser.Physics.Arcade.Body | null;
        if (!enemyBody) return true;
        if (Math.abs(enemyBody.velocity.x) < 30) {
          enemy.setVelocityX(Phaser.Math.Between(-95, 95));
        }
      }
      return true;
    });
  }

  private defeatEnemy(enemy: Phaser.Physics.Arcade.Sprite, scoreGain: number) {
    if (!enemy.active) return;
    enemy.disableBody(true, true);
    this.score += scoreGain;
    EventBus.emit("score-update", this.score);
    const t = this.add
      .text(enemy.x, enemy.y - 10, `+${scoreGain} 💥`, { fontSize: "18px", color: "#fff3a8" })
      .setOrigin(0.5)
      .setDepth(40);
    this.tweens.add({
      targets: t,
      y: t.y - 24,
      alpha: 0,
      duration: 400,
      onComplete: () => t.destroy(),
    });
  }

// Mostra a tela de "Começar Surpresa" e aguarda clique
private showStartSurpriseScreen() {

    // IMAGEM DE FUNDO
    const bg = this.add.image(640, 360, "photo-2")
        .setDepth(0)
        .setDisplaySize(1280, 720);

    // TEXTO
    const startText = this.add.text(640, 360, "Começar Surpresa", {
        fontSize: "48px",
        color: "#fff",
        fontStyle: "bold",
    })
    .setOrigin(0.5)
    .setDepth(1);

    startText.setInteractive({ useHandCursor: true });

    startText.once("pointerdown", () => {
        startText.destroy();
        bg.destroy();
        this.playIntroVinheta();
    });

}

// Toca a vinheta de início e depois chama a música principal
private playIntroVinheta() {
  if (!this.htmlBgm) {
    this.htmlBgm = new Audio("/audio/VINHETA_PREPARE-SE_2023_gratis_videoscurtos_shortsvideo_videosvirais.mp3");
    this.htmlBgm.loop = false;
    this.htmlBgm.volume = 0.35;
    this.htmlBgm.addEventListener("ended", () => this.startBackgroundMusic());
  }
  void this.htmlBgm.play();
}

// Toca a música principal após a vinheta
private startBackgroundMusic() {
  if (!this.secondaryBgm) {
    this.secondaryBgm = new Audio("/audio/Anna_Queiroz_A_Flor_de_SP.mp3");
    this.secondaryBgm.loop = true;
    this.secondaryBgm.volume = 0.35;
  }
  void this.secondaryBgm.play();

}
  private checkFinalPortalTrigger() {
    if (this.questionOpen || this.gameEnded || !this.finalPortal) return;

    const distance = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y,
      this.finalPortal.x,
      this.finalPortal.y,
    );

    if (distance > 95) return;

    const finalQuestionIndex = this.perguntas.length - 1;
    if (this.perguntasRespondidas >= finalQuestionIndex) {
      if (!this.finalPortalTriggered) {
        this.finalPortalTriggered = true;
        this.emitHud("Portal ativado! Pergunta final liberada 💖");
        this.openQuestion(finalQuestionIndex);
      }
      return;
    }

    if (!this.finalPortalHintShown) {
      this.finalPortalHintShown = true;
      this.emitHud("Portal encontrado! Vamos responder as perguntas restantes ✨");
    }
    this.openQuestion();
  }

  private playSfx(type: "collect" | "hit" | "jump" | "answer" | "win") {
    if (!("context" in this.sound)) return;
    const ctx = this.sound.context as AudioContext;
    if (!ctx) return;

    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    const tones = {
      collect: { freq: 740, duration: 0.08, volume: 0.03, type: "triangle" as OscillatorType },
      hit: { freq: 180, duration: 0.14, volume: 0.045, type: "sawtooth" as OscillatorType },
      jump: { freq: 420, duration: 0.06, volume: 0.03, type: "square" as OscillatorType },
      answer: { freq: 620, duration: 0.1, volume: 0.035, type: "sine" as OscillatorType },
      win: { freq: 900, duration: 0.22, volume: 0.04, type: "triangle" as OscillatorType },
    };
    const tone = tones[type];

    oscillator.type = tone.type;
    oscillator.frequency.setValueAtTime(tone.freq, now);
    if (type === "hit") {
      oscillator.frequency.exponentialRampToValueAtTime(110, now + tone.duration);
    }
    gain.gain.setValueAtTime(tone.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + tone.duration);

    oscillator.start(now);
    oscillator.stop(now + tone.duration);
  }

  private spawnCubes(total: number) {
    this.cubes = this.physics.add.group({
      key: "coffee-item",
      repeat: total - 1,
      setXY: { x: 180, y: 200, stepX: 120 },
    });

    this.cubes.children.iterate((child) => {
      const cube = child as Phaser.Physics.Arcade.Sprite;
      cube.setDisplaySize(34, 34);
      cube.setBounceY(Phaser.Math.FloatBetween(0.12, 0.28));
      cube.setCollideWorldBounds(true);
      cube.setVelocity(Phaser.Math.Between(-12, 12), 0);

      const x = Phaser.Math.Between(90, this.AREA_COUNT * this.AREA_WIDTH - 90);
      cube.setPosition(x, Phaser.Math.Between(180, 980));
      return true;
    });

    this.physics.add.collider(this.cubes, this.platforms);

    this.physics.add.overlap(this.player, this.cubes, (_player, cubeObj) => {
      if (this.questionOpen || this.gameEnded) return;
      const cube = cubeObj as Phaser.Physics.Arcade.Sprite;
      cube.disableBody(true, true);
      this.collectCube(cube.x, cube.y);
    });
  }

  private spawnEnemies(total: number) {
    this.enemies = this.physics.add.group({
      key: "enemy-custom",
      repeat: total - 1,
      setXY: { x: 360, y: 1030, stepX: 220 },
    });

    this.enemies.children.iterate((child) => {
      const enemy = child as Phaser.Physics.Arcade.Sprite;
      enemy.setDisplaySize(62, 62);
      enemy.setCollideWorldBounds(true);
      enemy.setBounce(1, 0.2);
      enemy.setVelocityX(Phaser.Math.Between(-95, 95));
      enemy.setPosition(
        Phaser.Math.Between(180, this.AREA_COUNT * this.AREA_WIDTH - 180),
        Phaser.Math.Between(980, 1140),
      );
      return true;
    });

    this.physics.add.collider(this.enemies, this.platforms);
    this.physics.add.collider(this.enemies, this.enemyPlatforms);
    this.physics.add.overlap(this.player, this.enemies, () => {
      if (this.questionOpen || this.gameEnded) return;
      this.hitEnemy();
    });
  }

  private startEnemySpawner() {
    this.enemySpawnEvent = this.time.addEvent({
      delay: 6500,
      loop: true,
      callback: () => {
        if (this.gameEnded || this.questionOpen || this.isPaused) return;
        if (this.enemies.countActive(true) >= 14) return;

        const enemy = this.enemies.create(
          Phaser.Math.Between(220, this.AREA_COUNT * this.AREA_WIDTH - 220),
          Phaser.Math.Between(980, 1120),
          "enemy-custom",
        ) as Phaser.Physics.Arcade.Sprite;

        enemy.setDisplaySize(62, 62);
        enemy.setCollideWorldBounds(true);
        enemy.setBounce(1, 0.2);
        enemy.setVelocityX(Phaser.Math.Between(-90, 90));
      },
    });
  }

  private startRomanticSkyEvent() {
    this.scheduleNextSkyPlane();
  }

  private scheduleNextSkyPlane() {
    this.skyPlaneEvent?.destroy();
    this.skyPlaneEvent = this.time.delayedCall(
      Phaser.Math.Between(6000, 10000),
      () => {
        if (!this.gameEnded && !this.questionOpen && !this.isPaused && this.area >= 2) {
          this.spawnRomanticPlane();
        }
        this.scheduleNextSkyPlane();
      },
    );
  }

  private spawnRomanticPlane() {
    const cam = this.cameras.main;
    const fromLeft = Math.random() > 0.5;
    const dir = fromLeft ? 1 : -1;
    const startX = fromLeft ? cam.scrollX - 120 : cam.scrollX + cam.width + 120;
    const endX = fromLeft ? cam.scrollX + cam.width + 160 : cam.scrollX - 160;
    const y = cam.scrollY + Phaser.Math.Between(120, 280);
    const message = Phaser.Utils.Array.GetRandom(this.romanticSkyMessages);

    const planeSprite = this.add.image(0, 0, "romantic-plane-2").setDisplaySize(96, 58);
    if (dir < 0) {
      planeSprite.setFlipX(true);
    }
    const propeller = this.add.rectangle(47 * dir, -1, 3, 15, 0xffffff, 0.85);

    const ropeA = this.add.rectangle(-50 * dir, 7, 2, 16, 0xffffff, 0.95);
    const ropeB = this.add.rectangle(-84 * dir, 8, 2, 16, 0xffffff, 0.95);
    const bannerBg = this.add
      .rectangle(-130 * dir, 16, 190, 36, 0xffedf5, 0.98)
      .setStrokeStyle(2, 0xff8dbd);
    const bannerText = this.add
      .text(-130 * dir, 16, message, {
        fontSize: "15px",
        fontStyle: "bold",
        color: "#a10e59",
        align: "center",
      })
      .setOrigin(0.5)
      .setWordWrapWidth(170, true);

    const plane = this.add.container(startX, y, [
      planeSprite,
      propeller,
      ropeA,
      ropeB,
      bannerBg,
      bannerText,
    ]);

    plane.setDepth(4);

    this.tweens.add({
      targets: propeller,
      angle: 360,
      duration: 180,
      repeat: -1,
    });

    this.tweens.add({
      targets: [bannerBg, bannerText],
      y: "+=3",
      duration: 520,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    this.tweens.add({
      targets: plane,
      x: endX,
      duration: Phaser.Math.Between(10500, 14000),
      ease: "Sine.easeInOut",
      onComplete: () => {
        plane.destroy(true);
      },
    });
  }

  private checkHoleDefeat() {
    if (this.gameEnded || this.questionOpen) return;
    const overHole = this.holeRanges.some(
      (hole) => this.player.x > hole.start && this.player.x < hole.end,
    );

    if (overHole && this.player.y > 1178) {
      this.damageTaken = this.MAX_DAMAGE;
      this.playSfx("hit");
      this.emitHud("Ops! O porquinho caiu no buraco. Isso conta como derrota 🕳️");
      this.endRun(
        "Oh não! 🐷",
        "O porquinho caiu em um buraco brincalhão do caminho. Isso foi contabilizado como derrota. Respire e tente de novo!",
      );
    }
  }

  private hitEnemy() {
    if (this.player.alpha < 1) return;

    this.score = Math.max(0, this.score - 20);
    this.playSfx("hit");
    EventBus.emit("score-update", this.score);
    const died = this.applyDamage(45);
    if (died) {
      this.endRun(
        "Dano excessivo! 💥",
        "Você sofreu dano demais dos inimigos e isso contou como derrota. Tente desviar mais e usar os poderes!",
      );
      return;
    }
    this.emitHud(
      `Ai! Porquinho travesso te atrasou. -20 cafés 😵 (Dano ${this.damageTaken}/${this.MAX_DAMAGE})`,
    );

    const knock = this.facingDir === 1 ? -180 : 180;
    this.player.setVelocity(knock, -130);

    this.tweens.add({
      targets: this.player,
      alpha: 0.4,
      yoyo: true,
      repeat: 5,
      duration: 80,
      onComplete: () => {
        this.player.setAlpha(1);
      },
    });
  }

  private collectCube(x: number, y: number) {
    this.score += 15;
    this.cubeCounter += 1;
    this.playSfx("collect");
    EventBus.emit("score-update", this.score);

    const gainText = this.add
      .text(x, y, "+15 ☕", { fontSize: "22px", color: "#7d0062" })
      .setDepth(20)
      .setOrigin(0.5)
      .setAlpha(0.95)
      .setScale(0.9);
    this.tweens.add({
      targets: gainText,
      y: y - 36,
      alpha: 0,
      duration: 420,
      onComplete: () => gainText.destroy(),
    });

    this.emitHud("Boa! Continue explorando as áreas para novas surpresas.");
  }

  private updateCurrentArea() {
    const currentArea = Phaser.Math.Clamp(
      Math.floor(this.player.x / this.AREA_WIDTH) + 1,
      1,
      this.AREA_COUNT,
    );

    if (currentArea !== this.area) {
      this.area = currentArea;
      this.emitHud(`Você chegou na Área ${this.area}. Continue explorando!`);
    }

    if (this.area === 10 && !this.finalPortalTriggered) {
      const finalQuestionIndex = this.perguntas.length - 1;
      if (this.perguntasRespondidas >= finalQuestionIndex) {
        this.finalPortalTriggered = true;
        this.emitHud("Área 10 desbloqueada! Pergunta final ativada 💖");
        this.openQuestion(finalQuestionIndex);
        return;
      }
    }

    if (
      this.QUESTION_AREAS.includes(this.area) &&
      !this.askedAreas.has(this.area) &&
      this.perguntasRespondidas < this.perguntas.length - 1 &&
      this.totalDistance >= this.nextQuestionDistance
    ) {
      this.openQuestion();
    }
  }

  private openQuestion(indexOverride?: number) {
    const questionIndex = indexOverride ?? this.perguntasRespondidas;
    const pergunta = this.perguntas[questionIndex];
    if (!pergunta) return;

    this.questionOpen = true;
    this.player.setVelocity(0, 0);
    this.physics.world.pause();
    EventBus.emit("question-open", {
      id: pergunta.id,
      pergunta: pergunta.pergunta,
      opcoes: pergunta.opcoes,
      area: this.area,
      isFinalQuestion: pergunta.id === "final-fisica",
      headline: pergunta.headline,
    });
    this.emitHud("Pergunta especial desbloqueada após explorar bastante! Escolha com o coração.");
  }

  private handleQuestionAnswered = ({
    id,
    answerIndex,
  }: {
    id: string;
    answerIndex: number;
  }) => {
    if (!this.questionOpen || this.gameEnded) return;
    const pergunta = this.perguntas[this.perguntasRespondidas];
    if (!pergunta || pergunta.id !== id) return;

    this.questionOpen = false;
    this.physics.world.resume();
    EventBus.emit("question-close");

    const isCorrect = answerIndex === pergunta.correta;
    this.score += isCorrect ? 30 : 5;
    this.playSfx("answer");
    EventBus.emit("score-update", this.score);

    if (!isCorrect) {
      const died = this.applyDamage(30);
      if (died) {
        this.emitHud("Resposta errada com dano acumulado. Isso também contou como derrota 💔");
        this.endRun(
          "Coração sobrecarregado 💔",
          "Você errou e o dano acumulado ficou excessivo. Isso foi contabilizado como derrota. Reinicie e tente novamente!",
        );
        return;
      }
    }

    const reaction = isCorrect
      ? "Resposta certa! Você conhece direitinho nosso amor 💖"
      : "Quase! Mas tá valendo, seguimos juntinhos nessa aventura 🐷";
    this.perguntasRespondidas += 1;
    this.askedAreas.add(this.area);
    this.nextQuestionDistance += 1700;

    this.emitHud(reaction);

    if (pergunta.id === "final-fisica") {
      if (isCorrect) {
        this.triggerMiniCooperCelebration();
      } else {
        this.startFinale();
      }
      return;
    }

    if (this.perguntasRespondidas >= this.perguntas.length) {
      this.startFinale();
    }
  };

  private triggerMiniCooperCelebration() {
    this.gameEnded = true;
    this.physics.world.pause();
    this.playSfx("win");
    this.emitHud("Resposta lendária! Preparando sua surpresa final 💝");




    for (let i = 0; i < 120; i += 1) {
      const confetti = this.add
        .image(
          this.cameras.main.scrollX + Phaser.Math.Between(20, 700),
          this.cameras.main.scrollY - Phaser.Math.Between(20, 220),
          "fx-confetti-romantic",
        )
        .setDepth(90)
        .setScale(Phaser.Math.FloatBetween(0.04, 0.08));

      this.tweens.add({
        targets: confetti,
        y: this.cameras.main.scrollY + 1320,
        x: confetti.x + Phaser.Math.Between(-80, 80),
        angle: Phaser.Math.Between(-240, 240),
        duration: Phaser.Math.Between(1500, 2600),
        onComplete: () => confetti.destroy(),
      });
    }

    for (let i = 0; i < 28; i += 1) {
      const heart = this.add
        .image(
          this.player.x + Phaser.Math.Between(-130, 130),
          this.player.y + Phaser.Math.Between(-10, 50),
          "fx-hearts-romantic",
        )
        .setDepth(95)
        .setAlpha(0.9)
        .setScale(Phaser.Math.FloatBetween(0.05, 0.1));

      this.tweens.add({
        targets: heart,
        y: heart.y - Phaser.Math.Between(180, 320),
        x: heart.x + Phaser.Math.Between(-40, 40),
        alpha: 0,
        duration: Phaser.Math.Between(1300, 2100),
        delay: Phaser.Math.Between(0, 600),
        onComplete: () => heart.destroy(),
      });
    }

 this.tweens.add({
  targets: [this.player, this.pigFace],
  y: "-=24",
  yoyo: true,
  repeat: 5,
  duration: 220,
  ease: "Sine.easeInOut",
});

this.time.delayedCall(2600, () => {
  EventBus.emit("game-over", {
    score: this.score,
    title: "PARABÉNS ANNA QUEIROZ! 🎉",
    message:
      "Você ganhou um MINI COOPER! 🚗\n\n(Infelizmente só dentro do jogo...)\n\nMas ganhou algo melhor:\nUM BEIJO DO MARIO 💖",
  });
});
}

private startFinale() {
  this.gameEnded = true;
  this.physics.world.pause();
  this.playSfx("win");

  this.emitHud("Última surpresa chegando... prepare-se, Anna! 🎉");

  // chuva de porquinhos
  for (let i = 0; i < 28; i += 1) {
    const pig = this.physics.add.sprite(
      Phaser.Math.Between(this.player.x - 260, this.player.x + 260),
      Phaser.Math.Between(100, 500),
      "pig-party"
    );

    pig.setScale(Phaser.Math.FloatBetween(0.12, 0.2));
    pig.setVelocity(
      Phaser.Math.Between(-120, 120),
      Phaser.Math.Between(-220, -60)
    );

    pig.setBounce(0.8);
    pig.setCollideWorldBounds(true);
  }

  this.time.delayedCall(2400, () => {
    EventBus.emit("game-over", {
      score: this.score,
      title: "Parabéns, Anna! 🐷🎂",
      message:
        "Feliz aniversário, Anna Queiroz! Que seu novo ciclo seja tão leve quanto nossas risadas, tão doce quanto nossos momentos e tão especial quanto você é pra mim. Eu te amo!",
    });
  });
}

private emitHud(comentario: string) {
  EventBus.emit("hud-update", {
    area: this.area,
    progresso: `${this.perguntasRespondidas}/${this.perguntas.length}`,
    vida: this.MAX_DAMAGE - this.damageTaken,
    comentario,
  });
}

private handlePause = () => {
  if (this.isPaused || this.questionOpen || this.gameEnded) return;

  this.isPaused = true;
  this.physics.world.pause();

  this.sound.pauseAll();
  this.htmlBgm?.pause();
  this.secondaryBgm?.pause();

  EventBus.emit("game-paused");
};

private handleResume = () => {
  if (!this.isPaused || this.gameEnded) return;

  this.isPaused = false;

  this.physics.world.resume();
  this.sound.resumeAll();

  if (this.switchedToSecondary) {
    void this.secondaryBgm?.play();
  } else {
    void this.htmlBgm?.play();
  }

  EventBus.emit("game-resumed");
};

private handleRestart = () => {
  this.sound.stopAll();

  if (this.htmlBgm) {
    this.htmlBgm.pause();
    this.htmlBgm.currentTime = 0;
  }

  if (this.secondaryBgm) {
    this.secondaryBgm.pause();
    this.secondaryBgm.currentTime = 0;
  }

  this.switchedToSecondary = false;

  this.scene.restart();
};

private handleGoToMenu = () => {
  this.isPaused = false;

  this.sound.stopAll();

  if (this.htmlBgm) {
    this.htmlBgm.pause();
    this.htmlBgm.currentTime = 0;
  }

  if (this.secondaryBgm) {
    this.secondaryBgm.pause();
    this.secondaryBgm.currentTime = 0;
  }

  this.switchedToSecondary = false;

  this.scene.stop();
  this.scene.start("PreloaderScene");
};

private applyDamage(amount: number) {
  this.damageTaken = Phaser.Math.Clamp(
    this.damageTaken + amount,
    0,
    this.MAX_DAMAGE
  );

  return this.damageTaken >= this.MAX_DAMAGE;
}

private isTouchPointer(pointer: Phaser.Input.Pointer) {
  const evt =
    pointer.event as PointerEvent | TouchEvent | MouseEvent | undefined;

  if (evt && "pointerType" in evt) {
    return evt.pointerType === "touch";
  }

  return Boolean(pointer.wasTouch);
}

private endRun(title: string, message: string) {
  if (this.gameEnded) return;

  this.gameEnded = true;
  this.physics.world.pause();

  EventBus.emit("game-over", {
    score: this.score,
    title,
    message,
  });
}

}