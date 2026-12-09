import Phaser from 'phaser';

const WIDTH = 48;
const HEIGHT = 80;
const GROUND_OFFSET = 58;
const VISUAL_SCALE = 0.82;
const BODY_SCALE = 0.86;

const getWorldScale = (scene) => scene.worldScaleFactor ?? 1;

export class Carrot extends Phaser.GameObjects.Container {
  constructor(
    scene,
    x,
    groundY,
    { kind = 'carrot', heightOffset = GROUND_OFFSET } = {},
  ) {
    const worldScale = getWorldScale(scene);
    super(scene, x, groundY - heightOffset * worldScale);

    this.kind = kind;
    this.heightOffset = heightOffset * worldScale;
    this.itemWidth = WIDTH * worldScale;
    this.itemHeight = HEIGHT * worldScale;
    this.setSize(this.itemWidth, this.itemHeight);

    const textureKey = kind === 'golden-carrot' ? 'item-golden-carrot' : 'item-carrot';
    this.add(scene.add.image(0, 0, textureKey).setDisplaySize(
      (WIDTH + 12) * VISUAL_SCALE * worldScale,
      (HEIGHT + 8) * VISUAL_SCALE * worldScale,
    ));

    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.body.setSize(36 * BODY_SCALE * worldScale, 60 * BODY_SCALE * worldScale);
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
