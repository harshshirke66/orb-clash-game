import { Board } from '../core/Board';
import { Player } from '../core/Player';
import { CellCoord } from '../types/game';

export interface MoveValidation {
  isValid: boolean;
  reason?: string;
}

export class MoveValidator {
  public static validate(
    board: Board,
    player: Player,
    target: CellCoord,
    isGameOver: boolean = false
  ): MoveValidation {
    if (isGameOver) {
      return { isValid: false, reason: 'Game has already finished' };
    }

    if (player.isEliminated) {
      return { isValid: false, reason: 'Player is eliminated' };
    }

    if (!board.isValidCoord(target.row, target.col)) {
      return { isValid: false, reason: `Coordinates (${target.row}, ${target.col}) are out of bounds` };
    }

    const cell = board.getCell(target.row, target.col);
    if (!cell) {
      return { isValid: false, reason: 'Cell does not exist' };
    }

    // A player can only select an empty cell or their own cell
    if (!cell.isEmpty() && cell.ownerId !== player.id) {
      return {
        isValid: false,
        reason: `Cell is owned by Player ${cell.ownerId}. You can only select empty or your own cells.`
      };
    }

    return { isValid: true };
  }
}

