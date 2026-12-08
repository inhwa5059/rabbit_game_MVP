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

    this.add(scene.add.image(0, 0, 'obstacle-tree').setDisplaySize(WIDTH + 28, HEIGHT + 24));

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
