import Phaser from 'phaser';
import { getRoundConfig, ROUND_CONFIGS } from '../config/roundConfig.js';
import { gameSession } from '../systems/GameSession.js';
import { audioManager, bindAudioUnlock } from '../systems/AudioManager.js';
import { bindScreenKeys, createButton, drawMenuBackground } from '../ui/createButton.js';

export class RoundCompleteScene extends Phaser.Scene {
  constructor() {
    super('RoundCompleteScene');
  }

  create() {
    bindAudioUnlock(this);
    this.isStartingNextRound = false;
    audioManager.playMusic('roundClearMelody');
    const background = drawMenuBackground(this);
    this.layoutBackground = background.layout;
    this.title = this.add.text(0, 0, '라운드 도착!', {
      fontFamily: 'sans-serif',
      fontSize: '38px',
      color: '#30415f',
      fontStyle: 'bold',
      stroke: '#ffffff',
      strokeThickness: 5,
    }).setOrigin(0.5).setScrollFactor(0);
    this.details = this.add.text(0, 0, '', {
      fontFamily: 'sans-serif',
      fontSize: '21px',
      color: '#536783',
      align: 'center',
      lineSpacing: 10,
    }).setOrigin(0.5).setScrollFactor(0);
    this.nextButton = createButton(this, '다음 라운드', () => this.startNextRound());
    bindScreenKeys(this, () => this.startNextRound());
    this.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this);
    });
    this.layout(this.scale.gameSize);
  }

  startNextRound() {
    if (this.isStartingNextRound || gameSession.roundNumber >= ROUND_CONFIGS.length) {
      return;
    }

    this.isStartingNextRound = true;
    gameSession.startRound(gameSession.roundNumber + 1);
    audioManager.playMusicAfterUnlock('startMelody');
    this.scene.start('GameScene');
  }

  layout(gameSize) {
    const { width, height } = gameSize;
    const shortSide = Math.min(width, height);
    const currentRound = getRoundConfig(gameSession.roundNumber);
    const nextRound = getRoundConfig(gameSession.roundNumber + 1);
    this.layoutBackground(gameSize);
    this.title.setPosition(width / 2, height * 0.24);
    this.title.setFontSize(Math.max(26, Math.min(42, shortSide * 0.085)));
    this.details.setText(
      `${currentRound.name} 완료!\n`
        + `도착 +500 + 목숨 ${gameSession.lastRoundLivesRemaining}×1,000 `
        + `= +${gameSession.lastRoundBonus}점\n`
        + `현재 점수: ${gameSession.score}\n`
        + `다음: ${nextRound.name}`,
    );
    this.details.setPosition(width / 2, height * 0.43);
    this.details.setFontSize(Math.max(16, Math.min(22, shortSide * 0.044)));
    this.nextButton
      .setPosition(width / 2, height * 0.68)
      .setSize(Math.min(340, width * 0.88), Math.max(44, Math.min(60, height * 0.1)))
      .setFontSize(Math.max(16, Math.min(22, shortSide * 0.045)));
  }
}
