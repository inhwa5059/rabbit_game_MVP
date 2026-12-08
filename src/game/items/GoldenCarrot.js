import { Carrot } from './Carrot.js';

export class GoldenCarrot extends Carrot {
  constructor(scene, x, groundY) {
    super(scene, x, groundY, {
      kind: 'golden-carrot',
      bodyColor: 0xffd34e,
      outlineColor: 0xb77b15,
      detailColor: 0xe7a92a,
    });
  }
}
