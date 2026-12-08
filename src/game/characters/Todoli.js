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
    this.earPivot.add(scene.add.image(-25, -43, 'todoli-ear').setDisplaySize(36, 90));
    this.earPivot.add(scene.add.image(25, -43, 'todoli-ear').setDisplaySize(36, 90));
    this.add(this.earPivot);

    this.add(scene.add.image(0, -87, 'todoli-body'));
    this.add(scene.add.image(0, -153, 'todoli-head'));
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
}
