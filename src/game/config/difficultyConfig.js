export const DEFAULT_DIFFICULTY = 'normal';
// Temporary testing override; set to null to use each difficulty's base lives.
export const TEST_LIVES_OVERRIDE = 20;
const GOLDEN_CARROT_FREQUENCY_MULTIPLIER = 5;

export const DIFFICULTIES = Object.freeze({
  easy: Object.freeze({
    label: '쉬움',
    runSpeed: 270,
    lives: 5,
    obstacleSpacing: Object.freeze([820, 1120]),
    carrotSpacing: Object.freeze([380, 570]),
    snailSpacing: Object.freeze([1800, 2300]),
    goldenSpacing: Object.freeze([1900, 2700]),
  }),
  normal: Object.freeze({
    label: '보통',
    runSpeed: 320,
    lives: 3,
    obstacleSpacing: Object.freeze([650, 900]),
    carrotSpacing: Object.freeze([500, 760]),
    snailSpacing: Object.freeze([1500, 1900]),
    goldenSpacing: Object.freeze([2500, 3400]),
  }),
  hard: Object.freeze({
    label: '어려움',
    runSpeed: 370,
    lives: 2,
    obstacleSpacing: Object.freeze([500, 700]),
    carrotSpacing: Object.freeze([680, 960]),
    snailSpacing: Object.freeze([1200, 1600]),
    goldenSpacing: Object.freeze([3200, 4200]),
  }),
});

export function getDifficultyConfig(difficultyName, roundNumber) {
  const difficulty = DIFFICULTIES[difficultyName];
  if (!difficulty) {
    throw new RangeError(`Unknown difficulty: ${difficultyName}`);
  }
  if (!Number.isInteger(roundNumber) || roundNumber < 1) {
    throw new RangeError(`Invalid round number: ${roundNumber}`);
  }

  const roundsCompleted = roundNumber - 1;
  const scaleRange = (range, multiplier) => range.map((value) => (
    Math.max(1, Math.round(value * multiplier))
  ));

  return {
    ...difficulty,
    lives: TEST_LIVES_OVERRIDE ?? difficulty.lives,
    roundNumber,
    runSpeed: Math.round(difficulty.runSpeed * (1 + roundsCompleted * 0.06)),
    obstacleSpacing: scaleRange(
      difficulty.obstacleSpacing,
      Math.max(0.7, 1 - roundsCompleted * 0.08),
    ),
    carrotSpacing: scaleRange(
      difficulty.carrotSpacing,
      1 + roundsCompleted * 0.08,
    ),
    snailSpacing: scaleRange(
      difficulty.snailSpacing,
      Math.max(0.75, 1 - roundsCompleted * 0.07),
    ),
    goldenSpacing: scaleRange(
      difficulty.goldenSpacing,
      (1 / GOLDEN_CARROT_FREQUENCY_MULTIPLIER) * (1 + roundsCompleted * 0.1),
    ),
  };
}

export function getStartingLives(difficultyName) {
  const difficulty = DIFFICULTIES[difficultyName];
  if (!difficulty) {
    throw new RangeError(`Unknown difficulty: ${difficultyName}`);
  }
  return TEST_LIVES_OVERRIDE ?? difficulty.lives;
}
