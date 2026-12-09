import Phaser from 'phaser';
import { bindScreenKeys, createButton, drawMenuBackground } from '../ui/createButton.js';
import { gameSession } from '../systems/GameSession.js';
import { audioManager, bindAudioUnlock } from '../systems/AudioManager.js';

export class EndingScene extends Phaser.Scene {
  constructor() {
    super('EndingScene');
  }

  create() {
    bindAudioUnlock(this);
    const background = drawMenuBackground(this, 0xf6e8ae, 0x9bdc9a);
    this.layoutBackground = background.layout;
    this.title = this.add.text(0, 0, '토돌이의 모험 완료!', {
      fontFamily: 'sans-serif',
      fontSize: '40px',
      color: '#805f20',
      fontStyle: 'bold',
      stroke: '#ffffff',
      strokeThickness: 5,
    }).setOrigin(0.5).setScrollFactor(0);
    this.details = this.add.text(0, 0, '', {
      fontFamily: 'sans-serif',
      fontSize: '22px',
      color: '#536783',
      align: 'center',
      lineSpacing: 10,
    }).setOrigin(0.5).setScrollFactor(0);
    this.menuButton = createButton(this, '처음으로', () => this.returnToMenu());
    bindScreenKeys(this, () => this.returnToMenu());
    this.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this);
    });
    audioManager.playMusic('endingMelody');
    this.layout(this.scale.gameSize);
  }

  returnToMenu() {
    audioManager.stopMusic();
    this.scene.start('MenuScene');
  }

  layout(gameSize) {
    const { width, height } = gameSize;
    const shortSide = Math.min(width, height);
    this.layoutBackground(gameSize);
    this.title.setPosition(width / 2, height * 0.28);
    this.title.setFontSize(Math.max(27, Math.min(44, shortSide * 0.09)));
    this.details
      .setText(
        `세 라운드를 모두 통과했어요!\n최종 점수: ${gameSession.score}\n`
          + `마지막 목숨 보너스: ${gameSession.lastRoundLivesRemaining} `
          + `× 1,000 = ${gameSession.lastRoundLivesBonus}점`,
      )
      .setPosition(width / 2, height * 0.47)
      .setFontSize(Math.max(17, Math.min(23, shortSide * 0.046)));
    this.menuButton
      .setPosition(width / 2, height * 0.69)
      .setSize(Math.min(340, width * 0.88), Math.max(44, Math.min(60, height * 0.1)))
      .setFontSize(Math.max(16, Math.min(22, shortSide * 0.045)));
  }
}
