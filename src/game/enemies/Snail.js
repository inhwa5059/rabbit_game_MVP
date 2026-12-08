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

    const drawing = scene.add.graphics();
    drawing.fillStyle(0x91c878, 1);
    drawing.lineStyle(3, 0x4f8150, 1);
    drawing.beginPath();
    drawing.moveTo(-31, 14);
    drawing.lineTo(-24, 4);
    drawing.lineTo(17, 4);
    drawing.lineTo(31, 12);
    drawing.lineTo(29, 20);
    drawing.lineTo(-27, 20);
    drawing.closePath();
    drawing.fillPath();
    drawing.strokePath();

    drawing.fillStyle(0xe89555, 1);
    drawing.lineStyle(3, 0x9d613e, 1);
    drawing.fillCircle(-5, 0, 19);
    drawing.strokeCircle(-5, 0, 19);
    drawing.lineStyle(2, 0xb86f46, 1);
    drawing.beginPath();
    drawing.arc(-5, 0, 11, 0, Math.PI * 1.65);
    drawing.strokePath();

    drawing.lineStyle(2, 0x4f8150, 1);
    drawing.beginPath();
    drawing.moveTo(20, 7);
    drawing.lineTo(23, -10);
    drawing.moveTo(30, 8);
    drawing.lineTo(33, -8);
    drawing.strokePath();
    drawing.fillStyle(0xffffff, 1);
    drawing.fillCircle(23, -10, 4);
    drawing.fillCircle(33, -8, 4);
    drawing.fillStyle(0x394451, 1);
    drawing.fillCircle(24, -10, 1.5);
    drawing.fillCircle(34, -8, 1.5);
    this.add(drawing);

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
