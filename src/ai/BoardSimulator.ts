import { GameEngine } from '../core/GameEngine';
import { GameState } from '../core/GameState';
import { Player } from '../core/Player';
import { CellCoord, MoveResult } from '../types/game';

export interface SimulatedMoveOutcome {
  target: CellCoord;
  result: MoveResult;
  simulatedState: GameState;
  cellsCaptured: number;
  explosionsCount: number;
  chainSteps: number;
  isWinning: boolean;
  eliminatedOpponents: number;
  threatenedCellsCount: number;
  controlledCorners: number;
  controlledEdges: number;
  controlledCentres: number;
  controlledCriticals: number;
}

export class BoardSimulator {
  /**
   * Evaluates a candidate move on an isolated cloned game state.
   * Absolutely NO mutation occurs on the source engine or board.
   */
  public static simulate(
    engine: GameEngine,
    player: Player,
    target: CellCoord
  ): SimulatedMoveOutcome {
    const { simulatedState, result } = engine.simulateMove(player, target);

    let explosionsCount = 0;
    let chainSteps = 0;
    let cellsCaptured = 0;

    if (result.explosionSteps) {
      chainSteps = result.explosionSteps.length;
      explosionsCount = result.explosionSteps.reduce((sum, s) => sum + s.explodingCells.length, 0);

      // Sum cells that changed owner to player.id
      for (const step of result.explosionSteps) {
        for (const transfer of step.transfers) {
          if (transfer.explodingPlayerId === player.id) {
            cellsCaptured++;
          }
        }
      }
    }

    const isWinning = result.isGameOver === true && result.winnerId === player.id;
    const eliminatedOpponents = result.eliminatedPlayerIds ? result.eliminatedPlayerIds.length : 0;

    // Analyze board composition after the move
    const board = simulatedState.board;
    const ownedCells = board.getCellsOwnedBy(player.id);

    let controlledCorners = 0;
    let controlledEdges = 0;
    let controlledCentres = 0;
    let controlledCriticals = 0;
    let threatenedCellsCount = 0;

    for (const cell of ownedCells) {
      if (cell.positionType === 'corner') controlledCorners++;
      else if (cell.positionType === 'edge') controlledEdges++;
      else controlledCentres++;

      if (cell.isCritical()) controlledCriticals++;

      // Check if any orthogonal neighbour is an opponent's critical cell
      const neighbours = board.getOrthogonalNeighbours(cell.row, cell.col);
      for (const n of neighbours) {
        if (!n.isEmpty() && n.ownerId !== player.id && n.isCritical()) {
          threatenedCellsCount++;
          break; // Count once per threatened cell
        }
      }
    }

    return {
      target,
      result,
      simulatedState,
      cellsCaptured,
      explosionsCount,
      chainSteps,
      isWinning,
      eliminatedOpponents,
      threatenedCellsCount,
      controlledCorners,
      controlledEdges,
      controlledCentres,
      controlledCriticals
    };
  }
}

