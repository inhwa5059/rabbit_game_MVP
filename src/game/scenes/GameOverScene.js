import Phaser from 'phaser';
import { DIFFICULTIES } from '../config/difficultyConfig.js';
import { getRoundConfig } from '../config/roundConfig.js';
import { gameSession } from '../systems/GameSession.js';
import { audioManager, bindAudioUnlock } from '../systems/AudioManager.js';
import { createButton, drawMenuBackground } from '../ui/createButton.js';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOverScene');
  }

  create() {
    bindAudioUnlock(this);
    this.isTransitioning = false;
    audioManager.playMusic('gameOverMelody');
    const background = drawMenuBackground(this, 0xd5e1f3, 0x9ca9bb);
    this.layoutBackground = background.layout;
    this.title = this.add.text(0, 0, '다시 도전해요!', {
      fontFamily: 'sans-serif',
      fontSize: '38px',
      color: '#30415f',
      fontStyle: 'bold',
      stroke: '#ffffff',
      strokeThickness: 5,
    }).setOrigin(0.5).setScrollFactor(0);
    this.details = this.add.text(0, 0, '', {
      fontFamily: 'sans-serif',
      fontSize: '20px',
      color: '#536783',
      align: 'center',
      lineSpacing: 10,
    }).setOrigin(0.5).setScrollFactor(0);
    this.retryButton = createButton(this, '현재 라운드 다시 하기', () => this.retryCurrentRound());
    this.menuButton = createButton(this, '메뉴로', () => this.returnToMenu());
    this.keyHandler = (event) => {
      if (event.code === 'Enter' || event.code === 'Space') {
        this.retryCurrentRound();
      } else if (event.code === 'Escape') {
        this.returnToMenu();
      }
    };
    this.input.keyboard.on('keydown', this.keyHandler);
    this.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard.off('keydown', this.keyHandler);
      this.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this);
    });
    this.layout(this.scale.gameSize);
  }

  retryCurrentRound() {
    if (this.isTransitioning) {
      return;
    }

    this.isTransitioning = true;
    gameSession.restoreCheckpoint();
    audioManager.playMusicAfterUnlock('startMelody');
    this.scene.start('GameScene');
  }

  returnToMenu() {
    if (this.isTransitioning) {
      return;
    }

    this.isTransitioning = true;
    audioManager.stopMusic();
    this.scene.start('MenuScene');
  }

  layout(gameSize) {
    const { width, height } = gameSize;
    const shortSide = Math.min(width, height);
    const round = getRoundConfig(gameSession.roundNumber);
    const difficulty = DIFFICULTIES[gameSession.difficultyName].label;
    this.layoutBackground(gameSize);
    this.title.setPosition(width / 2, height * 0.24);
    this.title.setFontSize(Math.max(26, Math.min(42, shortSide * 0.085)));
    this.details.setText(
      `${round.name} · ${difficulty}\n점수: ${gameSession.score} (재도전 시 ${gameSession.checkpointScore}점부터)`,
    );
    this.details.setPosition(width / 2, height * 0.4);
    this.details.setFontSize(Math.max(15, Math.min(21, shortSide * 0.042)));

    const buttonWidth = Math.min(340, width * 0.88);
    const buttonHeight = Math.max(42, Math.min(58, height * 0.09));
    this.retryButton
      .setPosition(width / 2, height * 0.6)
      .setSize(buttonWidth, buttonHeight)
      .setFontSize(Math.max(15, Math.min(20, shortSide * 0.04)));
    this.menuButton
      .setPosition(width / 2, height * 0.72)
      .setSize(buttonWidth, buttonHeight)
      .setFontSize(Math.max(15, Math.min(20, shortSide * 0.04)));
  }
}
