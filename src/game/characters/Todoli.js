import Phaser from 'phaser';

export class Todoli extends Phaser.GameObjects.Container {
  constructor(scene, x, y) {
    super(scene, x, y);

    this.goldenAura = scene.add.graphics();
    this.goldenAura.lineStyle(6, 0xffc72b, 0.9);
    this.goldenAura.strokeRoundedRect(-67, -218, 134, 216, 48);
    this.goldenAura.setVisible(false);
    this.add(this.goldenAura);

    this.earPivot = scene.add.container(0, -128);
    const ears = scene.add.graphics();
    this.drawEars(ears);
    this.earPivot.add(ears);
    this.add(this.earPivot);

    const drawing = scene.add.graphics();
    this.drawBody(drawing);
    this.drawHead(drawing);
    this.add(drawing);
    this.setSize(150, 220);
    scene.add.existing(this);
  }

  setGoldenState(isGolden) {
    this.goldenAura.setVisible(isGolden);
  }

  playJumpAnimation() {
    this.scene.tweens.killTweensOf(this.earPivot);
    this.earPivot.setAngle(-24);
    this.scene.tweens.add({
      targets: this.earPivot,
      angle: 0,
      duration: 260,
      ease: 'Back.Out',
    });
  }

  drawEars(graphics) {
    graphics.fillStyle(0xffffff, 1);
    graphics.lineStyle(3, 0x5b6174, 1);
    graphics.fillRoundedRect(-39, -82, 28, 82, 14);
    graphics.strokeRoundedRect(-39, -82, 28, 82, 14);
    graphics.fillRoundedRect(11, -82, 28, 82, 14);
    graphics.strokeRoundedRect(11, -82, 28, 82, 14);

    graphics.fillStyle(0xf4a6b8, 1);
    graphics.fillRoundedRect(-32, -73, 14, 63, 7);
    graphics.fillRoundedRect(18, -73, 14, 63, 7);
  }

  drawBody(graphics) {
    graphics.fillStyle(0xffffff, 1);
    graphics.lineStyle(3, 0x5b6174, 1);
    graphics.fillEllipse(0, -76, 62, 70);
    graphics.strokeEllipse(0, -76, 62, 70);

    graphics.fillStyle(0x68a9e8, 1);
    graphics.fillRoundedRect(-34, -104, 68, 47, 16);
    graphics.lineStyle(2, 0x477fb6, 1);
    graphics.strokeRoundedRect(-34, -104, 68, 47, 16);

    graphics.fillStyle(0x5274c7, 1);
    graphics.fillRoundedRect(-29, -63, 58, 25, 9);
    graphics.lineStyle(2, 0x405d9d, 1);
    graphics.strokeRoundedRect(-29, -63, 58, 25, 9);

    graphics.fillStyle(0xffffff, 1);
    graphics.lineStyle(3, 0x5b6174, 1);
    graphics.fillEllipse(-40, -85, 20, 34);
    graphics.strokeEllipse(-40, -85, 20, 34);
    graphics.fillEllipse(40, -85, 20, 34);
    graphics.strokeEllipse(40, -85, 20, 34);

    graphics.fillRoundedRect(-21, -43, 16, 29, 8);
    graphics.strokeRoundedRect(-21, -43, 16, 29, 8);
    graphics.fillRoundedRect(5, -43, 16, 29, 8);
    graphics.strokeRoundedRect(5, -43, 16, 29, 8);
    graphics.fillEllipse(-12, -9, 32, 15);
    graphics.strokeEllipse(-12, -9, 32, 15);
    graphics.fillEllipse(12, -9, 32, 15);
    graphics.strokeEllipse(12, -9, 32, 15);
  }

  drawHead(graphics) {
    graphics.fillStyle(0xffffff, 1);
    graphics.lineStyle(3, 0x5b6174, 1);
    graphics.fillCircle(0, -150, 47);
    graphics.strokeCircle(0, -150, 47);

    graphics.fillStyle(0x5b6174, 1);
    graphics.fillEllipse(-17, -153, 7, 11);
    graphics.fillEllipse(17, -153, 7, 11);
    graphics.fillStyle(0xffffff, 1);
    graphics.fillCircle(-18, -155, 2);
    graphics.fillCircle(16, -155, 2);

    graphics.fillStyle(0xf3a4b4, 0.8);
    graphics.fillEllipse(-30, -137, 13, 7);
    graphics.fillEllipse(30, -137, 13, 7);

    graphics.fillStyle(0xe98b9c, 1);
    graphics.fillTriangle(-5, -137, 5, -137, 0, -132);
    graphics.lineStyle(2, 0x5b6174, 1);
    graphics.beginPath();
    graphics.moveTo(0, -132);
    graphics.lineTo(0, -127);
    graphics.lineTo(-5, -125);
    graphics.moveTo(0, -127);
    graphics.lineTo(5, -125);
    graphics.strokePath();
  }
}
