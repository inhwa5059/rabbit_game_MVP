import Phaser from 'phaser';
import { Todoli } from '../characters/Todoli.js';
import { RockObstacle } from '../obstacles/RockObstacle.js';
import { TreeObstacle } from '../obstacles/TreeObstacle.js';
import { Carrot } from '../items/Carrot.js';
import { GoldenCarrot } from '../items/GoldenCarrot.js';
import { Snail } from '../enemies/Snail.js';
import { createGameTextures } from '../assets/createGameTextures.js';
import { DEFAULT_DIFFICULTY, getDifficultyConfig } from '../config/difficultyConfig.js';
import { getRoundConfig, ROUND_CONFIGS } from '../config/roundConfig.js';
import { audioManager, bindAudioUnlock } from '../systems/AudioManager.js';
import { gameSession } from '../systems/GameSession.js';
import { createButton } from '../ui/createButton.js';
import {
  CARROT_SCORE,
  GOLDEN_CARROT_SCORE,
  SNAIL_SCORE,
  ScoreManager,
} from '../systems/ScoreManager.js';

const CARROT_CLEARANCE = 140;
const SNAIL_STOMP_TOLERANCE = 4;
const GOLDEN_DURATION_MS = 8000;
const GOLDEN_CARROT_SEARCH_DISTANCE = 800;
const ROUND_DISTANCE = 21000;
const ROUND_BONUS = 500;
const LIFE_BONUS_PER_LIFE = 1000;
const DESKTOP_CHARACTER_SCALE = 0.8;
const DESKTOP_WORLD_SCALE = 1.08;
const JUMP_BUFFER_DURATION_MS = 150;
const COYOTE_TIME_MS = 100;

function isDesktopDevice(width) {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return !window.matchMedia('(pointer: coarse)').matches;
  }

  return width >= 768;
}

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
    this.runSpeed = 320;
    this.jumpSpeed = 950;
  }

  create() {
    createGameTextures(this);
    bindAudioUnlock(this);
    this.session = gameSession;
    this.destinationMarker = null;
    this.destinationHouse = null;
    this.isGameActive = true;
    this.isInvulnerable = false;
    this.isGolden = false;
    this.jumpBufferExpiresAt = 0;
    this.lastGroundedAt = this.time.now;
    this.hasJumpedSinceGrounded = false;
    this.goldenTimer = null;
    this.goldenExpiresAt = 0;
    this.difficultyName = this.session.difficultyName || DEFAULT_DIFFICULTY;
    this.roundNumber = this.session.roundNumber;
    this.roundConfig = getRoundConfig(this.roundNumber);
    this.difficulty = getDifficultyConfig(this.difficultyName, this.roundNumber);
    this.lives = this.difficulty.lives;
    this.runSpeed = this.difficulty.runSpeed;
    this.isDesktop = isDesktopDevice(this.scale.gameSize.width);
    this.worldScaleFactor = this.isDesktop ? DESKTOP_WORLD_SCALE : 1;
    this.scoreManager = new ScoreManager(this.session.score);
    this.snailStompStates = new WeakMap();

    this.background = this.add.graphics().setScrollFactor(0);
    this.ground = this.add.graphics().setScrollFactor(0);
    this.title = this.add.text(0, 0, '토돌이의 점프 모험', {
      fontFamily: 'sans-serif',
      fontSize: '36px',
      color: '#30415f',
      fontStyle: 'bold',
    }).setOrigin(0.5).setScrollFactor(0);
    this.subtitle = this.add.text(0, 0, 'Space / ↑ / 탭: 점프', {
      fontFamily: 'sans-serif',
      fontSize: '18px',
      color: '#536783',
    }).setOrigin(0.5).setScrollFactor(0);
    this.roundText = this.add.text(0, 0, '', {
      fontFamily: 'sans-serif',
      fontSize: '16px',
      color: '#30415f',
      fontStyle: 'bold',
      stroke: '#ffffff',
      strokeThickness: 4,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(10);
    this.todoli = new Todoli(this, 0, 0);
    this.physics.add.existing(this.todoli);
    this.todoli.body
      .setSize(64, 205)
      .setOffset(43, -95)
      .setCollideWorldBounds(false);

    this.livesText = this.add.text(0, 0, `남은 목숨: ${this.lives}`, {
      fontFamily: 'sans-serif',
      fontSize: '20px',
      color: '#30415f',
      fontStyle: 'bold',
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(10);
    this.remainingDistanceText = this.add.text(0, 0, '', {
      fontFamily: 'sans-serif',
      fontSize: '20px',
      color: '#30415f',
      fontStyle: 'bold',
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(10);
    this.scoreText = this.add.text(0, 0, `점수: ${this.scoreManager.score}`, {
      fontFamily: 'sans-serif',
      fontSize: '20px',
      color: '#30415f',
      fontStyle: 'bold',
    }).setOrigin(0, 0).setScrollFactor(0).setDepth(10);
    this.goldenStatusText = this.add.text(0, 0, '', {
      fontFamily: 'sans-serif',
      fontSize: '20px',
      color: '#9a6810',
      fontStyle: 'bold',
      stroke: '#ffffff',
      strokeThickness: 4,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(10).setVisible(false);
    this.mainMenuButton = createButton(this, '메인 메뉴', () => this.returnToMenu());
    this.mainMenuButton.background.setScrollFactor(0).setDepth(20);
    this.mainMenuButton.text.setScrollFactor(0).setDepth(21);

    this.floorCollider = this.add.rectangle(5000000, 0, 10000000, 1, 0xffffff).setVisible(false);
    this.physics.add.existing(this.floorCollider, true);
    this.physics.add.collider(this.todoli, this.floorCollider);

    this.obstacleGroup = this.add.group();
    this.physics.add.collider(
      this.todoli,
      this.obstacleGroup,
      this.handleObstacleCollision,
      null,
      this,
    );

    this.snailGroup = this.add.group();
    this.physics.add.collider(
      this.todoli,
      this.snailGroup,
      this.handleSnailCollision,
      this.processSnailCollision,
      this,
    );

    this.carrotGroup = this.add.group();
    this.physics.add.overlap(
      this.todoli,
      this.carrotGroup,
      this.collectCarrot,
      null,
      this,
    );

    this.goldenCarrotGroup = this.add.group();
    this.physics.add.overlap(
      this.todoli,
      this.goldenCarrotGroup,
      this.collectGoldenCarrot,
      null,
      this,
    );

    this.jumpKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.upKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP);
    this.jumpKey.on('down', this.jump, this);
    this.upKey.on('down', this.jump, this);

    const gameSize = this.scale.gameSize;
    this.cameras.main.setScroll(0, 0);
    this.layout(gameSize);
    const groundY = gameSize.height * 0.79;
    this.todoli.setPosition(gameSize.width * 0.37, groundY);
    this.todoli.body.reset(this.todoli.x, this.todoli.y);
    this.todoli.body.setVelocityX(this.runSpeed);
    this.nextObstacleX = this.todoli.x + Math.max(gameSize.width * 0.72, 420);
    this.nextCarrotX = this.todoli.x + Math.max(gameSize.width * 0.52, 360);
    this.nextSnailX = this.todoli.x + Math.max(gameSize.width * 1.15, 900);
    this.nextGoldenCarrotX = this.todoli.x + Math.max(gameSize.width * 1.3, 1200);
    this.beginRound();
    this.updateRemainingDistance();

    this.input.on(Phaser.Input.Events.POINTER_DOWN, this.handlePointerJump, this);

    this.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.goldenTimer?.remove(false);
      this.invulnerabilityTimer?.remove(false);
      this.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this);
      this.input.off(Phaser.Input.Events.POINTER_DOWN, this.handlePointerJump, this);
      this.jumpKey.off('down', this.jump, this);
      this.upKey.off('down', this.jump, this);
    });
  }

  beginRound() {
    this.roundStartX = this.todoli.x;
    this.roundEndX = this.roundStartX + ROUND_DISTANCE;
    this.todoli.body.setVelocity(this.runSpeed, 0);
    this.roundText.setText(
      `${this.roundNumber}/${ROUND_CONFIGS.length} ${this.roundConfig.name} · ${this.difficulty.label}`,
    );
    this.createDestinationMarker();
  }

  completeRound() {
    if (!this.isGameActive) {
      return;
    }

    this.isGameActive = false;
    this.todoli.stopRunningAnimation();
    this.remainingDistanceText.setText('남은 거리: 0');
    this.todoli.body.setVelocity(0, 0);
    this.clearRoundEntities();
    this.destinationMarker?.destroy();
    this.destinationMarker = null;
    this.destinationHouse = null;
    this.goldenTimer?.remove(false);
    this.goldenTimer = null;
    this.goldenExpiresAt = 0;
    this.isGolden = false;
    this.todoli.setGoldenState(false);
    this.goldenStatusText.setVisible(false);
    this.invulnerabilityTimer?.remove(false);
    this.invulnerabilityTimer = null;
    this.isInvulnerable = false;
    this.tweens.killTweensOf(this.todoli);
    this.todoli.setAlpha(1);

    const livesRemaining = Math.max(0, this.lives);
    const lifeBonus = livesRemaining * LIFE_BONUS_PER_LIFE;
    const roundBonus = ROUND_BONUS + lifeBonus;
    this.session.lastRoundLivesRemaining = livesRemaining;
    this.session.lastRoundLivesBonus = lifeBonus;
    this.session.lastRoundBonus = roundBonus;
    const score = this.scoreManager.add(roundBonus);
    this.session.score = score;
    this.scoreText.setText(`점수: ${score}`);
    this.showScorePopup(this.todoli.x, this.todoli.y - 245, roundBonus);

    if (this.roundNumber === ROUND_CONFIGS.length) {
      this.scene.start('EndingScene');
      return;
    }

    this.scene.start('RoundCompleteScene');
  }

  clearRoundEntities() {
    this.obstacleGroup.clear(true, true);
    this.snailGroup.clear(true, true);
    this.carrotGroup.clear(true, true);
    this.goldenCarrotGroup.clear(true, true);
    this.snailStompStates = new WeakMap();
  }

  createDestinationMarker() {
    const marker = this.add.container(this.roundEndX, this.groundY).setDepth(2);
    if (this.roundNumber === ROUND_CONFIGS.length) {
      this.destinationHouse = this.add.image(0, 0, 'destination-house');
      this.layoutDestinationHouse(this.scale.gameSize);
      marker.add(this.destinationHouse);
    }

    const drawing = this.add.graphics();
    drawing.fillStyle(0x536783, 1);
    drawing.fillRoundedRect(-5, -170, 10, 170, 4);
    drawing.fillStyle(0xffdf70, 1);
    drawing.fillTriangle(0, -166, 68, -145, 0, -123);
    drawing.lineStyle(3, 0xffffff, 1);
    drawing.strokeTriangle(0, -166, 68, -145, 0, -123);
    marker.add(drawing);
    marker.add(this.add.text(0, -194, '도착', {
      fontFamily: 'sans-serif',
      fontSize: '18px',
      color: '#30415f',
      fontStyle: 'bold',
      stroke: '#ffffff',
      strokeThickness: 4,
    }).setOrigin(0.5));
    this.destinationMarker = marker;
  }

  layout(gameSize) {
    const { width, height } = gameSize;
    const groundY = height * 0.79;
    const shortSide = Math.min(width, height);
    const wasOnGround = this.todoli.body.onFloor();
    this.groundY = groundY;

    this.background.clear();
    this.background.fillStyle(this.roundConfig.skyColor, 1);
    this.background.fillRect(0, 0, width, height);
    this.drawCloud(this.background, width * 0.2, height * 0.24, shortSide * 0.075);
    this.drawCloud(this.background, width * 0.78, height * 0.32, shortSide * 0.055);
    this.drawRoundScenery(this.background, width, height, shortSide);

    this.ground.clear();
    this.ground.fillStyle(this.roundConfig.groundColor, 1);
    this.ground.fillRect(0, groundY, width, height - groundY);
    this.ground.fillStyle(this.roundConfig.groundTopColor, 1);
    this.ground.fillRect(0, groundY, width, Math.max(5, height * 0.012));
    this.drawGroundPattern(this.ground, width, height, groundY);

    this.floorCollider.setPosition(5000000, groundY + (height - groundY) / 2);
    this.floorCollider.setSize(10000000, Math.max(1, height - groundY));
    this.floorCollider.body.updateFromGameObject();

    const isLandscape = width > height;
    const isCompactPortrait = !isLandscape && width < 500;
    this.title.setFontSize(Math.max(18, Math.min(38, shortSide * (isLandscape ? 0.05 : 0.075))));
    this.subtitle.setFontSize(Math.max(14, Math.min(20, shortSide * 0.04)));
    this.roundText.setFontSize(Math.max(14, Math.min(18, shortSide * 0.036)));
    this.goldenStatusText.setFontSize(Math.max(16, Math.min(22, shortSide * 0.045)));
    const topHudY = height * 0.05;
    const livesHudY = topHudY;
    const menuButtonWidth = Math.min(132, width - 32);
    const menuButtonHeight = Math.max(44, Math.min(52, shortSide * 0.12));
    this.mainMenuButton
      .setPosition(16 + menuButtonWidth / 2, topHudY + menuButtonHeight / 2)
      .setSize(menuButtonWidth, menuButtonHeight)
      .setFontSize(Math.max(13, Math.min(16, shortSide * 0.04)));
    const leftHudY = topHudY + menuButtonHeight + 8;
    this.scoreText.setPosition(20, leftHudY);
    this.scoreText.setFontSize(Math.max(16, Math.min(22, shortSide * 0.045)));

    const portraitTitleX = width / 2;
    const titleY = isCompactPortrait
      ? leftHudY + this.scoreText.height + 16 + this.title.height / 2
      : height * (isLandscape ? 0.045 : 0.105);
    this.title.setPosition(portraitTitleX, titleY);
    const subtitleY = isCompactPortrait
      ? titleY + this.title.height / 2 + 12 + this.subtitle.height / 2
      : height * (isLandscape ? 0.12 : 0.17);
    this.subtitle.setPosition(width / 2, subtitleY);
    const roundTextY = isCompactPortrait
      ? subtitleY + this.subtitle.height / 2 + 12 + this.roundText.height / 2
      : height * (isLandscape ? 0.18 : 0.215);
    this.roundText.setPosition(width / 2, roundTextY);
    const goldenStatusY = isCompactPortrait
      ? roundTextY + this.roundText.height / 2 + 12 + this.goldenStatusText.height / 2
      : height * (isLandscape ? 0.245 : width < 500 ? 0.29 : 0.235);
    this.goldenStatusText.setPosition(width / 2, goldenStatusY);
    this.livesText.setPosition(width - 20, livesHudY);
    const hudFontSize = Math.max(16, Math.min(22, shortSide * 0.045));
    this.livesText.setFontSize(hudFontSize);
    this.remainingDistanceText
      .setPosition(width - 20, livesHudY + this.livesText.height + 6)
      .setFontSize(hudFontSize);

    const characterScale = Math.min(width * 0.22 / 150, height * 0.3 / 220);
    this.todoli.setScale(characterScale * (this.isDesktop ? DESKTOP_CHARACTER_SCALE : 1));
    this.cameras.main.setScroll(this.cameras.main.scrollX, 0);

    for (const obstacle of this.obstacleGroup.getChildren()) {
      obstacle.placeOnGround(groundY);
    }
    for (const carrot of this.carrotGroup.getChildren()) {
      carrot.placeOnGround(groundY);
    }
    for (const carrot of this.goldenCarrotGroup.getChildren()) {
      carrot.placeOnGround(groundY);
    }
    for (const snail of this.snailGroup.getChildren()) {
      snail.placeOnGround(groundY);
    }
    if (this.destinationMarker) {
      this.destinationMarker.setPosition(this.roundEndX, groundY);
      if (this.roundNumber === ROUND_CONFIGS.length) {
        this.layoutDestinationHouse(gameSize);
      }
    }

    if (wasOnGround) {
      this.todoli.setY(groundY);
      this.todoli.body.reset(this.todoli.x, groundY);
      this.todoli.body.setVelocityX(this.isGameActive ? this.runSpeed : 0);
    }
  }

  update(time, delta) {
    if (!this.isGameActive) {
      return;
    }

    this.consumeBufferedJump(time);
    this.todoli.updateRunAnimation(
      time,
      this.todoli.body.onFloor() || this.todoli.body.blocked.down,
    );
    this.updateObstacles();
    this.updateCarrots();
    this.updateSnails();
    this.updateGoldenCarrots();

    if (this.todoli.x >= this.roundEndX) {
      this.completeRound();
      return;
    }

    if (this.isGolden) {
      const remaining = Math.max(0, Math.ceil((this.goldenExpiresAt - this.time.now) / 1000));
      this.goldenStatusText.setText(`황금 상태: ${remaining}초`);
    }

    const camera = this.cameras.main;
    const targetScrollX = this.todoli.x - this.scale.width * 0.34;
    const smoothing = 1 - Math.exp(-delta / 60);

    camera.scrollX = Phaser.Math.Linear(camera.scrollX, targetScrollX, smoothing);
    camera.scrollY = 0;
    this.updateRemainingDistance();
  }

  updateRemainingDistance() {
    if (!this.isGameActive) {
      return;
    }

    const camera = this.cameras.main;
    const playerScreenX = this.todoli.x - camera.scrollX;
    const playerWorldX = camera.scrollX + playerScreenX;
    const remaining = Math.max(0, Math.ceil(this.roundEndX - playerWorldX));
    this.remainingDistanceText.setText(`남은 거리: ${remaining.toLocaleString('ko-KR')}`);
  }

  jump() {
    if (!this.isGameActive) {
      return;
    }

    this.jumpBufferExpiresAt = this.time.now + JUMP_BUFFER_DURATION_MS;
    this.consumeBufferedJump(this.time.now);
  }

  handlePointerJump(pointer) {
    const button = this.mainMenuButton.background;
    const withinButtonHitArea = Math.abs(pointer.x - button.x)
      <= button.displayWidth / 2 + 12
      && Math.abs(pointer.y - button.y) <= button.displayHeight / 2;
    if (!withinButtonHitArea) {
      this.jump();
    }
  }

  consumeBufferedJump(time) {
    const body = this.todoli.body;
    const grounded = body.onFloor() || body.blocked.down;

    if (grounded && body.velocity.y >= 0) {
      this.lastGroundedAt = time;
      this.hasJumpedSinceGrounded = false;
    }

    if (!this.jumpBufferExpiresAt) {
      return;
    }
    if (time > this.jumpBufferExpiresAt) {
      this.jumpBufferExpiresAt = 0;
      return;
    }

    const withinCoyoteTime = !grounded && time - this.lastGroundedAt <= COYOTE_TIME_MS;
    if (this.hasJumpedSinceGrounded || (!grounded && !withinCoyoteTime)) {
      return;
    }

    this.jumpBufferExpiresAt = 0;
    this.hasJumpedSinceGrounded = true;
    this.todoli.body.setVelocityY(-this.jumpSpeed);
    this.todoli.playJumpAnimation();
    audioManager.play('jump');
  }

  updateObstacles() {
    const cameraLeft = this.cameras.main.scrollX;
    const spawnLimit = Math.min(
      cameraLeft + this.cameras.main.width + 300,
      this.roundEndX - 500,
    );

    while (this.nextObstacleX < spawnLimit) {
      this.spawnObstacle(this.nextObstacleX);
      this.nextObstacleX += Phaser.Math.Between(...this.difficulty.obstacleSpacing);
    }

    const obstacles = this.obstacleGroup.getChildren();
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const obstacle = obstacles[i];
      if (obstacle.x + obstacle.obstacleWidth / 2 < cameraLeft - 100) {
        this.removeObstacle(obstacle);
      }
    }
  }

  spawnObstacle(x) {
    const Obstacle = Phaser.Math.Between(0, 99) < this.roundConfig.treeChance
      ? TreeObstacle
      : RockObstacle;
    const obstacle = new Obstacle(this, x, this.groundY, this.worldScaleFactor);
    this.obstacleGroup.add(obstacle);
  }

  updateCarrots() {
    const cameraLeft = this.cameras.main.scrollX;
    const spawnLimit = Math.min(
      cameraLeft + this.cameras.main.width + 300,
      this.roundEndX - 300,
    );

    while (this.nextCarrotX < spawnLimit) {
      if (this.isCarrotPositionSafe(this.nextCarrotX)) {
        const heightOffset = Phaser.Math.Between(0, 99) < 35
          ? Phaser.Math.Between(215, 245)
          : undefined;
        const carrot = new Carrot(this, this.nextCarrotX, this.groundY, { heightOffset });
        this.carrotGroup.add(carrot);
      }

      this.nextCarrotX += Phaser.Math.Between(...this.difficulty.carrotSpacing);
    }

    const carrots = this.carrotGroup.getChildren();
    for (let i = carrots.length - 1; i >= 0; i--) {
      const carrot = carrots[i];
      if (carrot.x + carrot.itemWidth / 2 < cameraLeft - 100) {
        this.carrotGroup.remove(carrot, true, true);
      }
    }
  }

  updateSnails() {
    const cameraLeft = this.cameras.main.scrollX;
    const spawnLimit = Math.min(
      cameraLeft + this.cameras.main.width + 450,
      this.roundEndX - 350,
    );

    while (this.nextSnailX < spawnLimit) {
      this.snailGroup.add(new Snail(
        this,
        this.nextSnailX,
        this.groundY,
        this.worldScaleFactor,
      ));
      this.nextSnailX += Phaser.Math.Between(...this.difficulty.snailSpacing);
    }

    const snails = this.snailGroup.getChildren();
    for (let i = snails.length - 1; i >= 0; i--) {
      const snail = snails[i];
      if (snail.x + snail.enemyWidth / 2 < cameraLeft - 100) {
        this.removeSnail(snail);
      }
    }
  }

  updateGoldenCarrots() {
    const cameraLeft = this.cameras.main.scrollX;
    const spawnLimit = Math.min(
      cameraLeft + this.cameras.main.width + 80,
      this.roundEndX - 300,
    );

    while (this.nextGoldenCarrotX < spawnLimit) {
      const spawnX = this.findGoldenCarrotPosition(this.nextGoldenCarrotX, spawnLimit);
      const nextSpacing = Phaser.Math.Between(...this.difficulty.goldenSpacing);
      if (spawnX !== null) {
        this.goldenCarrotGroup.add(new GoldenCarrot(this, spawnX, this.groundY));
        this.nextGoldenCarrotX = spawnX + nextSpacing;
      } else {
        this.nextGoldenCarrotX += nextSpacing;
      }
    }

    const carrots = this.goldenCarrotGroup.getChildren();
    for (let i = carrots.length - 1; i >= 0; i--) {
      const carrot = carrots[i];
      if (carrot.x + carrot.itemWidth / 2 < cameraLeft - 100) {
        this.goldenCarrotGroup.remove(carrot, true, true);
      }
    }
  }

  isCarrotPositionSafe(x) {
    return this.obstacleGroup.getChildren().every((obstacle) => {
      const carrotWidth = 48 * this.worldScaleFactor;
      const clearDistance = (obstacle.obstacleWidth + carrotWidth) / 2 + CARROT_CLEARANCE;
      return Math.abs(obstacle.x - x) >= clearDistance;
    });
  }

  isGoldenCarrotPositionSafe(x) {
    const goldenWidth = 48 * this.worldScaleFactor;
    const obstaclesAreClear = this.obstacleGroup.getChildren().every((obstacle) => {
      const clearDistance = (obstacle.obstacleWidth + goldenWidth) / 2 + CARROT_CLEARANCE;
      return Math.abs(obstacle.x - x) >= clearDistance;
    });
    const regularCarrotsAreClear = this.carrotGroup.getChildren().every((carrot) => (
      Math.abs(carrot.x - x) >= (carrot.itemWidth + goldenWidth) / 2 + 80
    ));
    const snailsAreClear = this.snailGroup.getChildren().every((snail) => (
      Math.abs(snail.x - x) >= (snail.enemyWidth + goldenWidth) / 2 + 80
    ));

    return obstaclesAreClear && regularCarrotsAreClear && snailsAreClear;
  }

  findGoldenCarrotPosition(x, spawnLimit) {
    const searchLimit = Math.min(
      x + GOLDEN_CARROT_SEARCH_DISTANCE,
      spawnLimit - 1,
      this.roundEndX - 300,
    );
    for (let candidate = x; candidate <= searchLimit; candidate += 24) {
      if (this.isGoldenCarrotPositionSafe(candidate)) {
        return candidate;
      }
    }

    return null;
  }

  collectCarrot(todoli, carrot) {
    if (!carrot.active || !this.isGameActive) {
      return;
    }

    carrot.body.enable = false;
    this.carrotGroup.remove(carrot);
    const score = this.scoreManager.add(CARROT_SCORE);
    this.session.score = score;
    this.scoreText.setText(`점수: ${score}`);
    audioManager.play('carrot');

    this.tweens.add({
      targets: carrot,
      y: carrot.y - 24,
      scale: 1.35,
      alpha: 0,
      duration: 300,
      ease: 'Back.Out',
      onComplete: () => carrot.destroy(),
    });
    this.showScorePopup(carrot.x, carrot.y - 36, CARROT_SCORE);
  }

  collectGoldenCarrot(todoli, carrot) {
    if (!carrot.active || !this.isGameActive) {
      return;
    }

    carrot.body.enable = false;
    this.goldenCarrotGroup.remove(carrot);
    const score = this.scoreManager.add(GOLDEN_CARROT_SCORE);
    this.session.score = score;
    this.scoreText.setText(`점수: ${score}`);
    audioManager.play('golden');

    this.tweens.add({
      targets: carrot,
      y: carrot.y - 24,
      scale: 1.4,
      alpha: 0,
      duration: 350,
      ease: 'Back.Out',
      onComplete: () => carrot.destroy(),
    });
    this.showScorePopup(carrot.x, carrot.y - 36, GOLDEN_CARROT_SCORE);
    this.activateGoldenMode();
  }

  activateGoldenMode() {
    this.goldenTimer?.remove(false);
    this.isGolden = true;
    this.goldenExpiresAt = this.time.now + GOLDEN_DURATION_MS;
    this.goldenStatusText.setText('황금 상태: 8초').setVisible(true);
    this.todoli.setGoldenState(true);
    this.showGoldenNotice('황금 상태!', '#9a6810');
    this.goldenTimer = this.time.delayedCall(
      GOLDEN_DURATION_MS,
      this.endGoldenMode,
      [],
      this,
    );
  }

  endGoldenMode() {
    if (!this.isGolden) {
      return;
    }

    this.isGolden = false;
    this.goldenExpiresAt = 0;
    this.goldenTimer = null;
    this.goldenStatusText.setVisible(false);
    this.todoli.setGoldenState(false);
    if (this.isGameActive) {
      this.todoli.body.setVelocityX(this.runSpeed);
    }
    this.showGoldenNotice('황금 상태 종료', '#536783');
  }

  showGoldenNotice(message, color) {
    const notice = this.add.text(this.todoli.x, this.todoli.y - 205, message, {
      fontFamily: 'sans-serif',
      fontSize: '24px',
      color,
      fontStyle: 'bold',
      stroke: '#ffffff',
      strokeThickness: 5,
    }).setOrigin(0.5).setDepth(10);

    this.tweens.add({
      targets: notice,
      y: notice.y - 36,
      alpha: 0,
      duration: 1000,
      ease: 'Sine.Out',
      onComplete: () => notice.destroy(),
    });
  }

  processSnailCollision(todoli, snail) {
    const body = todoli.body;
    const previousBottom = body.prev.y + body.height;
    const isStomp = body.velocity.y > 0
      && previousBottom <= snail.body.top + SNAIL_STOMP_TOLERANCE;
    this.snailStompStates.set(snail, isStomp);
    return true;
  }

  handleSnailCollision(todoli, snail) {
    if (!snail.active) {
      return;
    }

    const isStomp = this.snailStompStates.get(snail) === true;
    const isGoldenKill = this.isGolden;
    this.snailStompStates.delete(snail);
    this.removeSnail(snail, isStomp || isGoldenKill);

    if (isStomp || isGoldenKill) {
      const score = this.scoreManager.add(SNAIL_SCORE);
      this.session.score = score;
      this.scoreText.setText(`점수: ${score}`);
      audioManager.play(isStomp ? 'stomp' : 'golden');
      this.showScorePopup(snail.x, snail.y - 28, SNAIL_SCORE);
      if (isStomp) {
        this.todoli.body.setVelocityY(-this.jumpSpeed * 0.55);
      }
      this.todoli.body.setVelocityX(this.runSpeed);
      return;
    }

    this.damagePlayer();
  }

  removeSnail(snail, stomped = false) {
    if (!snail.active) {
      return;
    }

    snail.body.enable = false;
    this.snailGroup.remove(snail);

    if (stomped) {
      this.tweens.add({
        targets: snail,
        scale: 0,
        alpha: 0,
        duration: 250,
        onComplete: () => snail.destroy(),
      });
      return;
    }

    snail.destroy();
  }

  showScorePopup(x, y, points) {
    const popup = this.add.text(x, y, `+${points}`, {
      fontFamily: 'sans-serif',
      fontSize: '22px',
      color: '#b85f20',
      fontStyle: 'bold',
      stroke: '#ffffff',
      strokeThickness: 4,
    }).setOrigin(0.5).setDepth(10);

    this.tweens.add({
      targets: popup,
      y: popup.y - 28,
      alpha: 0,
      duration: 500,
      ease: 'Sine.Out',
      onComplete: () => popup.destroy(),
    });
  }

  handleObstacleCollision(todoli, obstacle) {
    this.removeObstacle(obstacle);
    this.damagePlayer();
  }

  damagePlayer() {
    if (!this.isGameActive) {
      return;
    }

    if (this.isGolden) {
      this.todoli.body.setVelocityX(this.runSpeed);
      return;
    }

    if (this.isInvulnerable) {
      this.todoli.body.setVelocityX(this.runSpeed);
      return;
    }

    this.lives -= 1;
    this.livesText.setText(`남은 목숨: ${this.lives}`);

    if (this.lives === 0) {
      this.stopGame();
      return;
    }

    audioManager.play('damage');
    this.todoli.body.setVelocityX(this.runSpeed);
    this.isInvulnerable = true;
    this.tweens.add({
      targets: this.todoli,
      alpha: 0.2,
      duration: 100,
      yoyo: true,
      repeat: 4,
      onComplete: () => this.todoli.setAlpha(1),
    });
    this.invulnerabilityTimer = this.time.delayedCall(1000, () => {
      this.isInvulnerable = false;
      this.invulnerabilityTimer = null;
      this.tweens.killTweensOf(this.todoli);
      this.todoli.setAlpha(1);
    });
  }

  removeObstacle(obstacle) {
    if (obstacle.active) {
      this.obstacleGroup.remove(obstacle, true, true);
    }
  }

  stopGame() {
    if (!this.isGameActive) {
      return;
    }

    this.isGameActive = false;
    this.todoli.stopRunningAnimation();
    this.remainingDistanceText.setText('남은 거리: 0');
    this.session.score = this.scoreManager.score;
    this.todoli.body.setVelocity(0, 0);
    this.tweens.killTweensOf(this.todoli);
    this.todoli.setAlpha(1);
    this.scene.start('GameOverScene');
  }

  returnToMenu() {
    if (!this.isGameActive) {
      return;
    }

    this.isGameActive = false;
    this.todoli.stopRunningAnimation();
    this.todoli.body.setVelocity(0, 0);
    this.clearRoundEntities();
    this.destinationMarker?.destroy();
    this.destinationMarker = null;
    this.destinationHouse = null;
    this.goldenTimer?.remove(false);
    this.goldenTimer = null;
    this.goldenExpiresAt = 0;
    this.isGolden = false;
    this.todoli.setGoldenState(false);
    this.goldenStatusText.setVisible(false);
    this.invulnerabilityTimer?.remove(false);
    this.invulnerabilityTimer = null;
    this.isInvulnerable = false;
    this.tweens.killTweensOf(this.todoli);
    this.todoli.setAlpha(1);
    audioManager.stopMusic();
    this.scene.start('MenuScene');
  }

  drawCloud(graphics, x, y, radius) {
    graphics.fillStyle(0xffffff, 0.78);
    graphics.fillCircle(x - radius * 0.55, y, radius * 0.58);
    graphics.fillCircle(x, y - radius * 0.18, radius * 0.76);
    graphics.fillCircle(x + radius * 0.65, y, radius * 0.52);
    graphics.fillRoundedRect(x - radius, y - radius * 0.05, radius * 2, radius * 0.65, radius * 0.3);
  }

  layoutDestinationHouse({ width, height }) {
    const scale = Math.min(width * 0.24 / 240, height * 0.36 / 200);
    this.destinationHouse
      .setScale(scale)
      .setPosition(-width * 0.18, -this.destinationHouse.displayHeight / 2);
  }

  drawRoundScenery(graphics, width, height, shortSide) {
    const groundY = height * 0.79;
    if (this.roundConfig.scenery === 'park') {
      graphics.fillStyle(0x83c981, 1);
      graphics.fillCircle(width * 0.12, groundY * 0.93, shortSide * 0.055);
      graphics.fillCircle(width * 0.87, groundY * 0.91, shortSide * 0.07);
      graphics.fillStyle(0x9b6845, 1);
      graphics.fillRoundedRect(width * 0.115, groundY * 0.91, shortSide * 0.018, groundY * 0.1, 5);
      graphics.fillRoundedRect(width * 0.865, groundY * 0.9, shortSide * 0.02, groundY * 0.11, 5);
    } else if (this.roundConfig.scenery === 'neighborhood') {
      this.drawHouse(graphics, width * 0.13, groundY, shortSide * 0.24, 0xf3d7ae, 0xc87b62);
      this.drawHouse(graphics, width * 0.78, groundY, shortSide * 0.2, 0xe7d8c6, 0x7787a7);
    } else {
      graphics.fillStyle(0x777e91, 1);
      graphics.fillRect(0, height * 0.2, width * 0.2, groundY - height * 0.2);
      graphics.fillRect(width * 0.8, height * 0.13, width * 0.2, groundY - height * 0.13);
      graphics.fillStyle(0xf1d78c, 0.75);
      for (let row = 0; row < 3; row++) {
        graphics.fillRect(width * 0.035, height * (0.28 + row * 0.14), width * 0.045, height * 0.055);
        graphics.fillRect(width * 0.89, height * (0.23 + row * 0.14), width * 0.05, height * 0.055);
      }
    }
  }

  drawHouse(graphics, centerX, groundY, size, wallColor, roofColor) {
    const width = size * 0.85;
    const height = size * 0.7;
    graphics.fillStyle(wallColor, 1);
    graphics.fillRect(centerX - width / 2, groundY - height, width, height);
    graphics.fillStyle(roofColor, 1);
    graphics.fillTriangle(
      centerX - width * 0.62,
      groundY - height,
      centerX,
      groundY - height - size * 0.42,
      centerX + width * 0.62,
      groundY - height,
    );
    graphics.fillStyle(0x8db8d8, 1);
    graphics.fillRect(centerX - width * 0.32, groundY - height * 0.75, width * 0.2, height * 0.22);
    graphics.fillRect(centerX + width * 0.12, groundY - height * 0.75, width * 0.2, height * 0.22);
    graphics.fillStyle(0x8a624c, 1);
    graphics.fillRect(centerX - width * 0.09, groundY - height * 0.42, width * 0.2, height * 0.42);
  }

  drawGroundPattern(graphics, width, height, groundY) {
    if (this.roundConfig.scenery === 'park') {
      graphics.fillStyle(0x5da86b, 0.65);
      for (let x = 18; x < width; x += 74) {
        graphics.fillRoundedRect(x, groundY + height * 0.08, 24, 4, 2);
        graphics.fillRoundedRect(x + 32, groundY + height * 0.15, 15, 3, 2);
      }
      graphics.lineStyle(2, 0x71bd7c, 0.8);
      for (let x = 42; x < width; x += 96) {
        graphics.beginPath();
        graphics.moveTo(x, groundY + 8);
        graphics.lineTo(x - 3, groundY + 18);
        graphics.moveTo(x + 4, groundY + 9);
        graphics.lineTo(x + 7, groundY + 17);
        graphics.strokePath();
      }
      return;
    }

    if (this.roundConfig.scenery === 'neighborhood') {
      graphics.fillStyle(0x6e9a72, 0.5);
      graphics.fillRect(0, groundY + height * 0.07, width, 2);
      for (let x = 28; x < width; x += 90) {
        graphics.fillRect(x, groundY + height * 0.025, 2, height * 0.09);
      }
      return;
    }

    graphics.fillStyle(0xb9c0cc, 0.8);
    for (let x = 20; x < width; x += 88) {
      graphics.fillRoundedRect(x, groundY + height * 0.11, 42, 5, 2);
    }
    graphics.lineStyle(2, 0x838b99, 0.75);
    graphics.beginPath();
    graphics.moveTo(0, groundY + height * 0.04);
    graphics.lineTo(width, groundY + height * 0.04);
    graphics.strokePath();
  }
}
