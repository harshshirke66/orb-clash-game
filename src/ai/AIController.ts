import { GameEngine } from '../core/GameEngine';
import { Player } from '../core/Player';
import { CellCoord } from '../types/game';
import { BoardSimulator } from './BoardSimulator';
import { MoveEvaluator } from './MoveEvaluator';
import { AI_PROFILES } from './DifficultyConfig';

export class AIController {
  /**
   * Synchronously selects the best legal move according to the player's difficulty.
   */
  public static selectMove(engine: GameEngine, player: Player): CellCoord | null {
    const legalMoves = engine.getLegalMoves(player);
    if (legalMoves.length === 0) {
      return null;
    }

    const difficulty = player.aiDifficulty || 'medium';

    // Easy mode: random legal move selection
    if (difficulty === 'easy') {
      const randomIndex = Math.floor(Math.random() * legalMoves.length);
      return legalMoves[randomIndex];
    }

    // Medium / Hard: evaluate each legal move
    let bestMove: CellCoord = legalMoves[0];
    let highestScore = -Infinity;

    for (const move of legalMoves) {
      const outcome = BoardSimulator.simulate(engine, player, move);
      const score = MoveEvaluator.evaluate(outcome, player.id, difficulty);

      if (score > highestScore) {
        highestScore = score;
        bestMove = move;
      }
    }

    return bestMove;
  }

  /**
   * Selects move with an artificial async pause to feel natural and readable to players.
   */
  public static async selectMoveWithDelay(
    engine: GameEngine,
    player: Player,
    customDelayMs?: number
  ): Promise<CellCoord | null> {
    const difficulty = player.aiDifficulty || 'medium';
    const profile = AI_PROFILES[difficulty];
    const delay = customDelayMs !== undefined ? customDelayMs : profile.thinkDelayMs;

    if (delay > 0) {
      await new Promise((resolve) => setTimeout(resolve, delay));
    }

    return this.selectMove(engine, player);
  }
}

