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

    this.add(scene.add.image(0, 0, 'obstacle-rock').setDisplaySize(WIDTH + 8, HEIGHT + 8));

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
