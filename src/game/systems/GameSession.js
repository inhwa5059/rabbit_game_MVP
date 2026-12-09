import { DIFFICULTIES, DEFAULT_DIFFICULTY } from '../config/difficultyConfig.js';
import { ROUND_CONFIGS } from '../config/roundConfig.js';

class GameSession {
  constructor() {
    this.startNewRun(DEFAULT_DIFFICULTY);
  }

  startNewRun(difficultyName) {
    if (!DIFFICULTIES[difficultyName]) {
      throw new RangeError(`Unknown difficulty: ${difficultyName}`);
    }

    this.difficultyName = difficultyName;
    this.score = 0;
    this.roundNumber = 1;
    this.checkpointScore = 0;
    this.lastRoundLivesRemaining = 0;
    this.lastRoundLivesBonus = 0;
    this.lastRoundBonus = 0;
  }

  startRound(roundNumber) {
    if (!Number.isInteger(roundNumber) || roundNumber < 1 || roundNumber > ROUND_CONFIGS.length) {
      throw new RangeError(`Invalid round number: ${roundNumber}`);
    }

    this.roundNumber = roundNumber;
    this.checkpointScore = this.score;
  }

  restoreCheckpoint() {
    this.score = this.checkpointScore;
    return this.score;
  }
}

export const gameSession = new GameSession();
