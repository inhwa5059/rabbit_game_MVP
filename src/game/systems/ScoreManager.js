export const CARROT_SCORE = 100;
export const GOLDEN_CARROT_SCORE = 500;
export const SNAIL_SCORE = 200;

export class ScoreManager {
  constructor(initialScore = 0) {
    this.score = initialScore;
  }

  add(points) {
    this.score += points;
    return this.score;
  }
}
