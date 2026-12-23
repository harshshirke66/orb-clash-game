import { Board } from '../core/Board';
import { CellCoord, ExplosionStep, ExplosionTransfer } from '../types/game';
import { GAME_CONFIG } from '../config/gameConfig';

export interface ExplosionResolutionResult {
  steps: ExplosionStep[];
  totalExplosions: number;
  cellsCaptured: number;
  stabilized: boolean;
  iterationCount: number;
}

export class ExplosionResolver {
  /**
   * Resolves all cascading explosions on the board until a stable state is reached
   * or safety limits are encountered.
   *
   * @param board The board to mutate and resolve.
   * @param maxIterations Safety limit to avoid infinite loops.
   */
  public static resolve(
    board: Board,
    maxIterations: number = GAME_CONFIG.MAX_EXPLOSION_ITERATIONS
  ): ExplosionResolutionResult {
    const steps: ExplosionStep[] = [];
    let totalExplosions = 0;
    let cellsCaptured = 0;
    let stepCounter = 0;

    while (!board.isStable()) {
      if (stepCounter >= maxIterations) {
        console.warn(`[ExplosionResolver] Hit safety limit of ${maxIterations} iterations.`);
        return {
          steps,
          totalExplosions,
          cellsCaptured,
          stabilized: false,
          iterationCount: stepCounter
        };
      }

      stepCounter++;

      // 1. Identify all cells that can explode in this step
      const explodingCells = board.getCellsReadyToExplode();
      if (explodingCells.length === 0) {
        break;
      }

      const explodingCoords: CellCoord[] = [];
      const transfers: ExplosionTransfer[] = [];

      // We record all transfers first before applying them, so that simultaneous
      // explosions in the same wave emit their orbs synchronously.
      for (const cell of explodingCells) {
        const explodingPlayerId = cell.ownerId;
        if (explodingPlayerId === null) {
          continue;
        }

        explodingCoords.push({ row: cell.row, col: cell.col });
        totalExplosions++;

        const neighbours = board.getOrthogonalNeighbours(cell.row, cell.col);
        const orbsToRemove = neighbours.length; // Equals critical mass

        // Deduct critical mass from exploding cell
        cell.removeOrbs(orbsToRemove);

        // Queue transfer to each orthogonal neighbour
        for (const neighbour of neighbours) {
          transfers.push({
            from: { row: cell.row, col: cell.col },
            to: { row: neighbour.row, col: neighbour.col },
            explodingPlayerId
          });
        }
      }

      // 2. Apply all transfers to receiving cells
      for (const transfer of transfers) {
        const targetCell = board.getCell(transfer.to.row, transfer.to.col);
        if (!targetCell) continue;

        const previousOwner = targetCell.ownerId;
        targetCell.addOrb(transfer.explodingPlayerId, 1);

        // If target cell changed owner from another player to this exploding player
        if (previousOwner !== null && previousOwner !== transfer.explodingPlayerId) {
          cellsCaptured++;
        }
      }

      // 3. Take snapshot of board after this step
      const newCritical = board.getCriticalCells().map((c) => ({ row: c.row, col: c.col }));
      steps.push({
        stepIndex: stepCounter,
        explodingCells: explodingCoords,
        transfers,
        boardSnapshotAfterStep: board.toSnapshot(),
        newCriticalCells: newCritical
      });
    }

    return {
      steps,
      totalExplosions,
      cellsCaptured,
      stabilized: board.isStable(),
      iterationCount: stepCounter
    };
  }
}
