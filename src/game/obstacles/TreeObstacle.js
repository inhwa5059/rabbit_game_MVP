import Phaser from 'phaser';

const WIDTH = 88;
const HEIGHT = 148;

export class TreeObstacle extends Phaser.GameObjects.Container {
  constructor(scene, x, groundY, worldScale = scene.worldScaleFactor ?? 1) {
    const treeScale = Phaser.Math.FloatBetween(0.55, 1.15);
    const obstacleWidth = WIDTH * treeScale * worldScale;
    const obstacleHeight = HEIGHT * treeScale * worldScale;
    super(scene, x, groundY - obstacleHeight / 2);

    this.kind = 'tree';
    this.treeScale = treeScale;
    this.obstacleWidth = obstacleWidth;
    this.obstacleHeight = obstacleHeight;
    this.setSize(obstacleWidth, obstacleHeight);

    this.add(scene.add.image(0, 0, 'obstacle-tree').setDisplaySize(
      (WIDTH + 28) * treeScale * worldScale,
      (HEIGHT + 24) * treeScale * worldScale,
    ));

    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.body.setSize(
      (WIDTH - 8) * treeScale * worldScale,
      (HEIGHT - 8) * treeScale * worldScale,
    );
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
