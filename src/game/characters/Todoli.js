import Phaser from 'phaser';

const RUN_CYCLE_MS = 420;
const LEG_SWING_ANGLE = 30;
const ARM_SWING_ANGLE = 22;

export class Todoli extends Phaser.GameObjects.Container {
  constructor(scene, x, y) {
    super(scene, x, y);

    this.isRunning = false;
    this.runStartedAt = 0;
    this.goldenAura = scene.add.graphics();
    this.goldenAura.lineStyle(6, 0xffc72b, 0.9);
    this.goldenAura.strokeRoundedRect(-67, -218, 134, 216, 48);
    this.goldenAura.setVisible(false);
    this.add(this.goldenAura);

    this.bodyRig = scene.add.container(0, 0);
    this.add(this.bodyRig);

    this.backLeg = this.createLimb(scene, 'todoli-leg', -22, -63, 44, 70);
    this.bodyRig.add(this.backLeg);
    this.leftArm = this.createLimb(scene, 'todoli-arm', -43, -108, 34, 50);
    this.bodyRig.add(this.leftArm);

    this.bodyRig.add(scene.add.image(0, -87, 'todoli-body'));

    this.frontLeg = this.createLimb(scene, 'todoli-leg', 22, -63, 44, 70);
    this.bodyRig.add(this.frontLeg);
    this.rightArm = this.createLimb(scene, 'todoli-arm', 43, -108, 34, 50);
    this.bodyRig.add(this.rightArm);

    this.earPivot = scene.add.container(0, -157);
    this.earPivot.add(scene.add.image(-21, -39, 'todoli-ear').setDisplaySize(36, 88));
    this.earPivot.add(scene.add.image(21, -39, 'todoli-ear').setDisplaySize(36, 88));
    this.bodyRig.add(this.earPivot);
    this.bodyRig.add(scene.add.image(0, -154, 'todoli-head').setDisplaySize(136, 136));

    this.setSize(150, 220);
    scene.add.existing(this);
  }

  createLimb(scene, texture, x, y, width, height) {
    const pivot = scene.add.container(x, y);
    pivot.add(scene.add.image(0, height / 2, texture).setDisplaySize(width, height));
    return pivot;
  }

  setGoldenState(isGolden) {
    this.goldenAura.setVisible(isGolden);
  }

  updateRunAnimation(time, grounded) {
    const isGrounded = grounded && this.body.velocity.y >= 0;
    if (!isGrounded) {
      if (this.isRunning) {
        this.stopRunningAnimation();
      }
      return;
    }

    if (!this.isRunning) {
      this.isRunning = true;
      this.runStartedAt = time;
      this.scene.tweens.killTweensOf(this.earPivot);
    }

    const phase = ((time - this.runStartedAt) % RUN_CYCLE_MS) / RUN_CYCLE_MS
      * Math.PI * 2;
    const legSwing = Math.sin(phase) * LEG_SWING_ANGLE;
    this.frontLeg.setAngle(legSwing);
    this.backLeg.setAngle(-legSwing);
    this.leftArm.setAngle(-Math.sin(phase) * ARM_SWING_ANGLE);
    this.rightArm.setAngle(Math.sin(phase) * ARM_SWING_ANGLE);
    this.bodyRig.setY(-Math.abs(Math.sin(phase)) * 4);
    this.bodyRig.setScale(1, 1 + Math.max(0, Math.sin(phase)) * 0.015);
    this.earPivot.setAngle(Math.sin(phase * 2) * 5);
  }

  stopRunningAnimation() {
    this.isRunning = false;
    this.frontLeg.setAngle(0);
    this.backLeg.setAngle(0);
    this.leftArm.setAngle(0);
    this.rightArm.setAngle(0);
    this.bodyRig.setPosition(0, 0).setScale(1);
  }

  playJumpAnimation() {
    this.stopRunningAnimation();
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
