import { Board } from '../core/Board';
import { Player } from '../core/Player';
import { PlayerId } from '../types/game';

export class EliminationSystem {
  /**
   * Evaluates all players and marks any eligible player who owns 0 cells as eliminated.
   * Returns an array of PlayerIds who were newly eliminated in this check.
   */
  public static checkEliminations(board: Board, players: Player[]): PlayerId[] {
    const newlyEliminated: PlayerId[] = [];

    for (const player of players) {
      if (player.isEliminated) {
        continue;
      }

      // A player is eligible for elimination only after completing at least one valid move
      if (player.hasPlayed) {
        const ownedCellsCount = board.getPlayerCellCount(player.id);
        if (ownedCellsCount === 0) {
          player.eliminate();
          newlyEliminated.push(player.id);
        }
      }
    }

    return newlyEliminated;
  }
}

