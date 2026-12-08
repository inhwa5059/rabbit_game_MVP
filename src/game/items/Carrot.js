import Phaser from 'phaser';

const WIDTH = 48;
const HEIGHT = 80;
const GROUND_OFFSET = 58;

export class Carrot extends Phaser.GameObjects.Container {
  constructor(
    scene,
    x,
    groundY,
    {
      kind = 'carrot',
      bodyColor = 0xf28b35,
      outlineColor = 0xc76828,
      detailColor = 0xd7752b,
    } = {},
  ) {
    super(scene, x, groundY - GROUND_OFFSET);

    this.kind = kind;
    this.itemWidth = WIDTH;
    this.itemHeight = HEIGHT;
    this.setSize(WIDTH, HEIGHT);

    const drawing = scene.add.graphics();
    drawing.fillStyle(0x5cae67, 1);
    drawing.fillEllipse(-9, -38, 12, 21);
    drawing.fillEllipse(3, -41, 12, 24);
    drawing.fillEllipse(10, -35, 10, 18);

    drawing.fillStyle(bodyColor, 1);
    drawing.lineStyle(3, outlineColor, 1);
    drawing.beginPath();
    drawing.moveTo(-14, -29);
    drawing.lineTo(14, -29);
    drawing.lineTo(3, 25);
    drawing.lineTo(0, 33);
    drawing.lineTo(-3, 25);
    drawing.closePath();
    drawing.fillPath();
    drawing.strokePath();

    drawing.lineStyle(2, detailColor, 1);
    drawing.beginPath();
    drawing.moveTo(-7, -13);
    drawing.lineTo(-2, -10);
    drawing.moveTo(4, 0);
    drawing.lineTo(8, 2);
    drawing.moveTo(-3, 12);
    drawing.lineTo(1, 14);
    drawing.strokePath();
    this.add(drawing);

    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.body.setSize(36, 60);
  }

  placeOnGround(groundY) {
    this.setY(groundY - GROUND_OFFSET);
    const body = this.body;
    body.world.staticTree.remove(body);
    body.position.set(this.x - body.halfWidth, this.y - body.halfHeight);
    body.updateCenter();
    body.world.staticTree.insert(body);
  }
}
