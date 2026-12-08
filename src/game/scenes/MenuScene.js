import Phaser from 'phaser';
import {
  DEFAULT_DIFFICULTY,
  DIFFICULTIES,
  getStartingLives,
  TEST_LIVES_OVERRIDE,
} from '../config/difficultyConfig.js';
import { gameSession } from '../systems/GameSession.js';
import { bindAudioUnlock } from '../systems/AudioManager.js';
import { bindScreenKeys, createButton, drawMenuBackground } from '../ui/createButton.js';

const DIFFICULTY_ORDER = ['easy', 'normal', 'hard'];

function getLivesNotice(difficultyName) {
  const lives = getStartingLives(difficultyName);
  return TEST_LIVES_OVERRIDE === null
    ? `기본 목숨: ${lives}`
    : `테스트 설정: 모든 난이도 ${lives}목숨`;
}

function getDifficultyLabel(difficultyName) {
  const difficulty = DIFFICULTIES[difficultyName];
  return TEST_LIVES_OVERRIDE === null
    ? `${difficulty.label} · ${getStartingLives(difficultyName)}목숨`
    : `${difficulty.label} · 테스트 ${getStartingLives(difficultyName)}목숨 (기본 ${difficulty.lives})`;
}

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    bindAudioUnlock(this);
    const background = drawMenuBackground(this);
    this.layoutBackground = background.layout;
    this.selectedDifficulty = gameSession.difficultyName || DEFAULT_DIFFICULTY;
    this.title = this.add.text(0, 0, '토돌이의 점프 모험', {
      fontFamily: 'sans-serif',
      fontSize: '38px',
      color: '#30415f',
      fontStyle: 'bold',
      stroke: '#ffffff',
      strokeThickness: 5,
    }).setOrigin(0.5).setScrollFactor(0);
    this.instruction = this.add.text(0, 0, '난이도를 선택하고 모험을 시작하세요', {
      fontFamily: 'sans-serif',
      fontSize: '18px',
      color: '#536783',
      align: 'center',
    }).setOrigin(0.5).setScrollFactor(0);
    this.testLivesNotice = this.add.text(0, 0, getLivesNotice(this.selectedDifficulty), {
      fontFamily: 'sans-serif',
      fontSize: '16px',
      color: '#805f20',
      fontStyle: 'bold',
      align: 'center',
    }).setOrigin(0.5).setScrollFactor(0);

    this.difficultyButtons = new Map();
    for (const [index, difficultyName] of DIFFICULTY_ORDER.entries()) {
      const button = createButton(
        this,
        getDifficultyLabel(difficultyName),
        () => this.selectDifficulty(difficultyName),
      );
      this.difficultyButtons.set(difficultyName, button);
      button.setSelected(difficultyName === this.selectedDifficulty);
      button.order = index;
    }

    this.startButton = createButton(this, '게임 시작', () => this.startGame());
    this.keyHandler = (event) => {
      const difficultyByKey = {
        Digit1: 'easy',
        Numpad1: 'easy',
        Digit2: 'normal',
        Numpad2: 'normal',
        Digit3: 'hard',
        Numpad3: 'hard',
      };
      const difficulty = difficultyByKey[event.code];
      if (difficulty) {
        this.selectDifficulty(difficulty);
      } else if (event.code === 'Enter' || event.code === 'Space') {
        this.startGame();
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

  selectDifficulty(difficultyName) {
    if (!DIFFICULTIES[difficultyName]) {
      return;
    }

    this.selectedDifficulty = difficultyName;
    for (const [name, button] of this.difficultyButtons) {
      button.setSelected(name === difficultyName);
    }
    this.testLivesNotice.setText(getLivesNotice(difficultyName));
  }

  startGame() {
    gameSession.startNewRun(this.selectedDifficulty);
    this.scene.start('GameScene');
  }

  layout(gameSize) {
    const { width, height } = gameSize;
    const shortSide = Math.min(width, height);
    const buttonWidth = Math.min(360, width * 0.88);
    const buttonHeight = Math.max(38, Math.min(56, height * 0.085));

    this.layoutBackground(gameSize);
    this.title.setPosition(width / 2, height * 0.13);
    this.title.setFontSize(Math.max(24, Math.min(40, shortSide * 0.085)));
    this.instruction.setPosition(width / 2, height * 0.245);
    this.instruction.setFontSize(Math.max(14, Math.min(20, shortSide * 0.04)));
    this.testLivesNotice.setPosition(width / 2, height * 0.31);
    this.testLivesNotice.setFontSize(Math.max(13, Math.min(18, shortSide * 0.036)));

    for (const button of this.difficultyButtons.values()) {
      const y = height * (0.405 + button.order * 0.105);
      button.setPosition(width / 2, y).setSize(buttonWidth, buttonHeight);
      button.setFontSize(Math.max(13, Math.min(18, shortSide * 0.036)));
    }
    this.startButton
      .setPosition(width / 2, height * 0.76)
      .setSize(buttonWidth, buttonHeight * 1.08)
      .setFontSize(Math.max(16, Math.min(22, shortSide * 0.045)));
  }
}
