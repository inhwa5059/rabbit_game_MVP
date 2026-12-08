import { Carrot } from './Carrot.js';

export class GoldenCarrot extends Carrot {
  constructor(scene, x, groundY) {
    super(scene, x, groundY, { kind: 'golden-carrot' });
  }
}
