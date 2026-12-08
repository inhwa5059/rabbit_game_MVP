import Phaser from 'phaser';
import { GameScene } from './scenes/GameScene.js';

export const gameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  backgroundColor: '#b9e8ff',
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: 800,
    height: 600,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 1600 },
      debug: false,
    },
  },
  scene: [GameScene],
};
