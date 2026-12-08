import Phaser from 'phaser';
import { MenuScene } from './scenes/MenuScene.js';
import { GameScene } from './scenes/GameScene.js';
import { GameOverScene } from './scenes/GameOverScene.js';
import { RoundCompleteScene } from './scenes/RoundCompleteScene.js';
import { EndingScene } from './scenes/EndingScene.js';

export const gameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  backgroundColor: '#b9e8ff',
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: 960,
    height: 540,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 1600 },
      debug: false,
    },
  },
  scene: [MenuScene, GameScene, GameOverScene, RoundCompleteScene, EndingScene],
};
