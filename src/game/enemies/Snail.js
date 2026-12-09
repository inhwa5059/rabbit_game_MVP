import Phaser from 'phaser';

const WIDTH = 68;
const HEIGHT = 48;
const SPEED = 80;

export class Snail extends Phaser.GameObjects.Container {
  constructor(scene, x, groundY, worldScale = scene.worldScaleFactor ?? 1) {
    const enemyWidth = WIDTH * worldScale;
    const enemyHeight = HEIGHT * worldScale;
    super(scene, x, groundY - enemyHeight / 2);

    this.kind = 'snail';
    this.enemyWidth = enemyWidth;
    this.enemyHeight = enemyHeight;
    this.setSize(enemyWidth, enemyHeight);

    this.add(scene.add.image(0, 0, 'enemy-snail').setDisplaySize(
      88 * worldScale,
      62 * worldScale,
    ));

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.body
      .setSize((WIDTH - 10) * worldScale, (HEIGHT - 12) * worldScale)
      .setAllowGravity(false)
      .setImmovable(true)
      .setCollideWorldBounds(false)
      .setVelocityX(-SPEED);
  }

  placeOnGround(groundY) {
    const velocityX = this.body.velocity.x;
    this.body.reset(this.x, groundY - this.enemyHeight / 2);
    this.body.setAllowGravity(false).setImmovable(true).setVelocityX(velocityX);
  }
}
