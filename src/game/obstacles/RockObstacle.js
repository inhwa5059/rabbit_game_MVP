import Phaser from 'phaser';

const WIDTH = 88;
const HEIGHT = 56;

export class RockObstacle extends Phaser.GameObjects.Container {
  constructor(scene, x, groundY, worldScale = scene.worldScaleFactor ?? 1) {
    const obstacleWidth = WIDTH * worldScale;
    const obstacleHeight = HEIGHT * worldScale;
    super(scene, x, groundY - obstacleHeight / 2);

    this.kind = 'rock';
    this.obstacleWidth = obstacleWidth;
    this.obstacleHeight = obstacleHeight;
    this.setSize(obstacleWidth, obstacleHeight);

    this.add(scene.add.image(0, 0, 'obstacle-rock').setDisplaySize(
      (WIDTH + 8) * worldScale,
      (HEIGHT + 8) * worldScale,
    ));

    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.body.setSize((WIDTH - 10) * worldScale, (HEIGHT - 8) * worldScale);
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
