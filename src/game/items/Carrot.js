import Phaser from 'phaser';

const WIDTH = 48;
const HEIGHT = 80;
const GROUND_OFFSET = 58;

export class Carrot extends Phaser.GameObjects.Container {
  constructor(
    scene,
    x,
    groundY,
    { kind = 'carrot', heightOffset = GROUND_OFFSET } = {},
  ) {
    super(scene, x, groundY - heightOffset);

    this.kind = kind;
    this.heightOffset = heightOffset;
    this.itemWidth = WIDTH;
    this.itemHeight = HEIGHT;
    this.setSize(WIDTH, HEIGHT);

    const textureKey = kind === 'golden-carrot' ? 'item-golden-carrot' : 'item-carrot';
    this.add(scene.add.image(0, 0, textureKey).setDisplaySize(WIDTH + 12, HEIGHT + 8));

    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.body.setSize(36, 60);
  }

  placeOnGround(groundY) {
    this.setY(groundY - this.heightOffset);
    const body = this.body;
    body.world.staticTree.remove(body);
    body.position.set(this.x - body.halfWidth, this.y - body.halfHeight);
    body.updateCenter();
    body.world.staticTree.insert(body);
  }
}
