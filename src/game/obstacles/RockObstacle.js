import Phaser from 'phaser';

const WIDTH = 88;
const HEIGHT = 56;

export class RockObstacle extends Phaser.GameObjects.Container {
  constructor(scene, x, groundY) {
    super(scene, x, groundY - HEIGHT / 2);

    this.kind = 'rock';
    this.obstacleWidth = WIDTH;
    this.obstacleHeight = HEIGHT;
    this.setSize(WIDTH, HEIGHT);

    const drawing = scene.add.graphics();
    drawing.fillStyle(0x858d99, 1);
    drawing.lineStyle(3, 0x5b6174, 1);
    drawing.beginPath();
    drawing.moveTo(-43, 24);
    drawing.lineTo(-38, 2);
    drawing.lineTo(-24, -18);
    drawing.lineTo(-3, -27);
    drawing.lineTo(22, -21);
    drawing.lineTo(42, -2);
    drawing.lineTo(38, 19);
    drawing.lineTo(18, 26);
    drawing.closePath();
    drawing.fillPath();
    drawing.strokePath();
    drawing.fillStyle(0xb4bbc4, 1);
    drawing.fillEllipse(-7, -9, 20, 8);
    drawing.fillEllipse(21, 4, 10, 6);
    this.add(drawing);

    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.body.setSize(WIDTH - 10, HEIGHT - 8);
  }

  placeOnGround(groundY) {
    this.setY(groundY - this.obstacleHeight / 2);
    const body = this.body;
    body.world.staticTree.remove(body);
    body.position.set(this.x - body.halfWidth, this.y - body.halfHeight);
    body.updateCenter();
    body.world.staticTree.insert(body);
  }
}
