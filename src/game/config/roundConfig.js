export const ROUND_CONFIGS = Object.freeze([
  Object.freeze({
    name: '동네 놀이터',
    skyColor: 0xb9e8ff,
    groundColor: 0x9bdc9a,
    groundTopColor: 0x78c982,
    scenery: 'park',
    treeChance: 68,
  }),
  Object.freeze({
    name: '동네 주택가',
    skyColor: 0xc8e2ff,
    groundColor: 0x9ccc8c,
    groundTopColor: 0x78ad72,
    scenery: 'neighborhood',
    treeChance: 45,
  }),
  Object.freeze({
    name: '집으로 가는 골목',
    skyColor: 0xd7d9e8,
    groundColor: 0x969da9,
    groundTopColor: 0x747d8d,
    scenery: 'alley',
    treeChance: 22,
  }),
]);

export function getRoundConfig(roundNumber) {
  if (!Number.isInteger(roundNumber) || roundNumber < 1 || roundNumber > ROUND_CONFIGS.length) {
    throw new RangeError(`Invalid round number: ${roundNumber}`);
  }
  return ROUND_CONFIGS[roundNumber - 1];
}
