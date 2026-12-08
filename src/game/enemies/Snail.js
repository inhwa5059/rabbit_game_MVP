import Phaser from 'phaser';

const WIDTH = 68;
const HEIGHT = 48;
const SPEED = 80;

export class Snail extends Phaser.GameObjects.Container {
  constructor(scene, x, groundY) {
    super(scene, x, groundY - HEIGHT / 2);

    this.kind = 'snail';
    this.enemyWidth = WIDTH;
    this.enemyHeight = HEIGHT;
    this.setSize(WIDTH, HEIGHT);

    this.add(scene.add.image(0, 0, 'enemy-snail').setDisplaySize(88, 62));

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.body
      .setSize(WIDTH - 10, HEIGHT - 12)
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
