import { SimulatedMoveOutcome } from './BoardSimulator';
import { AIProfile, AI_PROFILES } from './DifficultyConfig';
import { AIDifficulty, PlayerId } from '../types/game';

export class MoveEvaluator {
  public static evaluate(
    outcome: SimulatedMoveOutcome,
    playerId: PlayerId,
    difficulty: AIDifficulty
  ): number {
    const profile: AIProfile = AI_PROFILES[difficulty] || AI_PROFILES.medium;

    // If game was lost by making this move (suicide)
    if (outcome.result.eliminatedPlayerIds?.includes(playerId)) {
      return -999999;
    }

    // Easy mode: uniform random evaluation
    if (difficulty === 'easy') {
      return Math.random() * 100;
    }

    // If move immediately wins the game
    if (outcome.isWinning) {
      return profile.weights.immediateWin;
    }

    const w = profile.weights;

    // C: opponent cells captured
    const cScore = w.cellsCaptured * outcome.cellsCaptured;

    // E: expected explosions & chain reactions
    const eScore = w.chainExplosions * outcome.explosionsCount + (outcome.chainSteps > 1 ? outcome.chainSteps * 15 : 0);

    // S: Strategic positioning (corner is safest & lowest critical mass, edge is 2nd, centre is vulnerable)
    const sScore =
      w.cornerControl * outcome.controlledCorners +
      w.edgeControl * outcome.controlledEdges +
      w.centreControl * outcome.controlledCentres +
      w.criticalMassAdvantage * outcome.controlledCriticals;

    // Eliminations bonus
    const elimScore = w.opponentElimination * outcome.eliminatedOpponents;

    // R: Risk penalty (our cells adjacent to opponent critical cells that could wipe us out next turn)
    const rPenalty = w.threatRisk * outcome.threatenedCellsCount;

    // V = 5C + 3E + 2S - 4R + bonus
    let totalScore = cScore + eScore + sScore + elimScore - rPenalty;

    // Add small jitter for medium difficulty if randomnessFactor > 0
    if (profile.randomnessFactor > 0) {
      const jitter = (Math.random() - 0.5) * 20 * profile.randomnessFactor;
      totalScore += jitter;
    }

    return totalScore;
  }
}

