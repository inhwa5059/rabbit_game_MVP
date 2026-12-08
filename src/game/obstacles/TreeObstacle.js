import Phaser from 'phaser';

const WIDTH = 88;
const HEIGHT = 148;

export class TreeObstacle extends Phaser.GameObjects.Container {
  constructor(scene, x, groundY) {
    super(scene, x, groundY - HEIGHT / 2);

    this.kind = 'tree';
    this.obstacleWidth = WIDTH;
    this.obstacleHeight = HEIGHT;
    this.setSize(WIDTH, HEIGHT);

    const drawing = scene.add.graphics();
    drawing.fillStyle(0x9b6845, 1);
    drawing.lineStyle(3, 0x714b38, 1);
    drawing.fillRoundedRect(-12, -20, 24, 88, 8);
    drawing.strokeRoundedRect(-12, -20, 24, 88, 8);

    drawing.fillStyle(0x52a56b, 1);
    drawing.lineStyle(3, 0x397d52, 1);
    drawing.fillCircle(0, -54, 29);
    drawing.strokeCircle(0, -54, 29);
    drawing.fillCircle(-22, -34, 24);
    drawing.strokeCircle(-22, -34, 24);
    drawing.fillCircle(22, -34, 24);
    drawing.strokeCircle(22, -34, 24);
    this.add(drawing);

    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.body.setSize(WIDTH - 8, HEIGHT - 8);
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
