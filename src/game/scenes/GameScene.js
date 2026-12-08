import Phaser from 'phaser';
import { Todoli } from '../characters/Todoli.js';
import { RockObstacle } from '../obstacles/RockObstacle.js';
import { TreeObstacle } from '../obstacles/TreeObstacle.js';
import { Carrot } from '../items/Carrot.js';
import { GoldenCarrot } from '../items/GoldenCarrot.js';
import { Snail } from '../enemies/Snail.js';
import {
  CARROT_SCORE,
  GOLDEN_CARROT_SCORE,
  SNAIL_SCORE,
  ScoreManager,
} from '../systems/ScoreManager.js';

const STARTING_LIVES = 3;
const CARROT_CLEARANCE = 140;
const SNAIL_STOMP_TOLERANCE = 4;
const GOLDEN_DURATION_MS = 8000;

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
    this.runSpeed = 320;
    this.jumpSpeed = 950;
  }

  create() {
    this.isGameActive = true;
    this.isInvulnerable = false;
    this.isGolden = false;
    this.goldenTimer = null;
    this.goldenExpiresAt = 0;
    this.lives = STARTING_LIVES;
    this.scoreManager = new ScoreManager();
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
    this.todoli = new Todoli(this, 0, 0);
    this.physics.add.existing(this.todoli);
    this.todoli.body
      .setSize(60, 180)
      .setOffset(45, -70)
      .setCollideWorldBounds(false);

    this.livesText = this.add.text(0, 0, `남은 목숨: ${this.lives}`, {
      fontFamily: 'sans-serif',
      fontSize: '20px',
      color: '#30415f',
      fontStyle: 'bold',
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(10);
    this.scoreText = this.add.text(0, 0, '점수: 0', {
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
    this.layout(gameSize);
    const groundY = gameSize.height * 0.79;
    this.todoli.setPosition(gameSize.width * 0.37, groundY);
    this.todoli.body.reset(this.todoli.x, this.todoli.y);
    this.todoli.body.setVelocityX(this.runSpeed);
    this.nextObstacleX = this.todoli.x + Math.max(gameSize.width * 0.72, 420);
    this.nextCarrotX = this.todoli.x + Math.max(gameSize.width * 0.52, 360);
    this.nextSnailX = this.todoli.x + Math.max(gameSize.width * 1.15, 900);
    this.nextGoldenCarrotX = this.todoli.x + Math.max(gameSize.width * 1.3, 1200);

    this.input.on(Phaser.Input.Events.POINTER_DOWN, this.jump, this);

    this.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this);
      this.input.off(Phaser.Input.Events.POINTER_DOWN, this.jump, this);
      this.jumpKey.off('down', this.jump, this);
      this.upKey.off('down', this.jump, this);
    });
  }

  layout(gameSize) {
    const { width, height } = gameSize;
    const groundY = height * 0.79;
    const shortSide = Math.min(width, height);
    const wasOnGround = this.todoli.body.onFloor();
    this.groundY = groundY;

    this.background.clear();
    this.background.fillStyle(0xb9e8ff, 1);
    this.background.fillRect(0, 0, width, height);
    this.drawCloud(this.background, width * 0.2, height * 0.24, shortSide * 0.075);
    this.drawCloud(this.background, width * 0.78, height * 0.32, shortSide * 0.055);

    this.ground.clear();
    this.ground.fillStyle(0x9bdc9a, 1);
    this.ground.fillRect(0, groundY, width, height - groundY);
    this.ground.fillStyle(0x78c982, 1);
    this.ground.fillRect(0, groundY, width, Math.max(5, height * 0.012));

    this.floorCollider.setPosition(5000000, groundY + (height - groundY) / 2);
    this.floorCollider.setSize(10000000, Math.max(1, height - groundY));
    this.floorCollider.body.updateFromGameObject();

    this.title.setPosition(width / 2, height * 0.105);
    this.title.setFontSize(Math.max(22, Math.min(38, shortSide * 0.075)));
    this.subtitle.setPosition(width / 2, height * 0.17);
    this.subtitle.setFontSize(Math.max(14, Math.min(20, shortSide * 0.04)));
    this.goldenStatusText.setPosition(width / 2, height * (width < 500 ? 0.29 : 0.235));
    this.goldenStatusText.setFontSize(Math.max(16, Math.min(22, shortSide * 0.045)));
    this.livesText.setPosition(width - 20, width < 500 ? height * 0.23 : height * 0.05);
    this.livesText.setFontSize(Math.max(16, Math.min(22, shortSide * 0.045)));
    this.scoreText.setPosition(20, height * 0.05);
    this.scoreText.setFontSize(Math.max(16, Math.min(22, shortSide * 0.045)));

    this.todoli.setScale(Math.min(width * 0.3 / 150, height * 0.43 / 220));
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

    this.updateObstacles();
    this.updateCarrots();
    this.updateSnails();
    this.updateGoldenCarrots();

    if (this.isGolden) {
      const remaining = Math.max(0, Math.ceil((this.goldenExpiresAt - this.time.now) / 1000));
      this.goldenStatusText.setText(`황금 상태: ${remaining}초`);
    }

    const camera = this.cameras.main;
    const targetScrollX = this.todoli.x - this.scale.width * 0.34;
    const smoothing = 1 - Math.exp(-delta / 60);

    camera.scrollX = Phaser.Math.Linear(camera.scrollX, targetScrollX, smoothing);
    camera.scrollY = 0;
  }

  jump() {
    if (!this.isGameActive || !this.todoli.body.onFloor()) {
      return;
    }

    this.todoli.body.setVelocityY(-this.jumpSpeed);
    this.todoli.playJumpAnimation();
  }

  updateObstacles() {
    const cameraLeft = this.cameras.main.scrollX;
    const spawnLimit = cameraLeft + this.cameras.main.width + 300;

    while (this.nextObstacleX < spawnLimit) {
      this.spawnObstacle(this.nextObstacleX);
      this.nextObstacleX += Phaser.Math.Between(650, 900);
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
    const Obstacle = Phaser.Math.Between(0, 1) === 0 ? RockObstacle : TreeObstacle;
    const obstacle = new Obstacle(this, x, this.groundY);
    this.obstacleGroup.add(obstacle);
  }

  updateCarrots() {
    const cameraLeft = this.cameras.main.scrollX;
    const spawnLimit = cameraLeft + this.cameras.main.width + 300;

    while (this.nextCarrotX < spawnLimit) {
      if (this.isCarrotPositionSafe(this.nextCarrotX)) {
        const carrot = new Carrot(this, this.nextCarrotX, this.groundY);
        this.carrotGroup.add(carrot);
      }

      this.nextCarrotX += Phaser.Math.Between(500, 760);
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
    const spawnLimit = cameraLeft + this.cameras.main.width + 450;

    while (this.nextSnailX < spawnLimit) {
      this.snailGroup.add(new Snail(this, this.nextSnailX, this.groundY));
      this.nextSnailX += Phaser.Math.Between(1500, 1900);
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
    const spawnLimit = cameraLeft + this.cameras.main.width + 80;

    while (this.nextGoldenCarrotX < spawnLimit) {
      if (this.isGoldenCarrotPositionSafe(this.nextGoldenCarrotX)) {
        this.goldenCarrotGroup.add(new GoldenCarrot(this, this.nextGoldenCarrotX, this.groundY));
      }

      this.nextGoldenCarrotX += Phaser.Math.Between(2500, 3400);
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
      const clearDistance = (obstacle.obstacleWidth + 48) / 2 + CARROT_CLEARANCE;
      return Math.abs(obstacle.x - x) >= clearDistance;
    });
  }

  isGoldenCarrotPositionSafe(x) {
    const goldenWidth = 48;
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

  collectCarrot(todoli, carrot) {
    if (!carrot.active || !this.isGameActive) {
      return;
    }

    carrot.body.enable = false;
    this.carrotGroup.remove(carrot);
    const score = this.scoreManager.add(CARROT_SCORE);
    this.scoreText.setText(`점수: ${score}`);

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
    this.scoreText.setText(`점수: ${score}`);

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
      this.scoreText.setText(`점수: ${score}`);
      this.showScorePopup(snail.x, snail.y - 28, SNAIL_SCORE);
      if (isStomp) {
        this.todoli.body.setVelocityY(-this.jumpSpeed * 0.55);
      }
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
    this.time.delayedCall(1000, () => {
      this.isInvulnerable = false;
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
    this.isGameActive = false;
    this.todoli.body.setVelocity(0, 0);
    this.tweens.killTweensOf(this.todoli);
    this.todoli.setAlpha(1);
    this.physics.world.pause();
  }

  drawCloud(graphics, x, y, radius) {
    graphics.fillStyle(0xffffff, 0.78);
    graphics.fillCircle(x - radius * 0.55, y, radius * 0.58);
    graphics.fillCircle(x, y - radius * 0.18, radius * 0.76);
    graphics.fillCircle(x + radius * 0.65, y, radius * 0.52);
    graphics.fillRoundedRect(x - radius, y - radius * 0.05, radius * 2, radius * 0.65, radius * 0.3);
  }
}
