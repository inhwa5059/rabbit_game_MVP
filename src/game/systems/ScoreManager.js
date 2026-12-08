export const CARROT_SCORE = 100;
export const SNAIL_SCORE = 200;

export class ScoreManager {
  constructor() {
    this.score = 0;
  }

  add(points) {
    this.score += points;
    return this.score;
  }
}
