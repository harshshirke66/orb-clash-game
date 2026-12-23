import { GameState } from './GameState';
import { Player } from './Player';
import { CellCoord, PlayerId } from '../types/game';
import { MoveValidation, MoveValidator } from '../systems/MoveValidator';
import { EliminationSystem } from '../systems/EliminationSystem';
import { WinConditionResult, WinConditionSystem } from '../systems/WinConditionSystem';

export class GameRules {
  public static validateMove(state: GameState, player: Player, target: CellCoord): MoveValidation {
    return MoveValidator.validate(state.board, player, target, state.isGameOver);
  }

  public static getLegalMoves(state: GameState, player: Player): CellCoord[] {
    if (state.isGameOver || player.isEliminated) {
      return [];
    }

    const legal: CellCoord[] = [];
    const allCells = state.board.getAllCells();

    for (const cell of allCells) {
      if (cell.isEmpty() || cell.isOwnedBy(player.id)) {
        legal.push({ row: cell.row, col: cell.col });
      }
    }

    return legal;
  }

  public static processEliminations(state: GameState): PlayerId[] {
    return EliminationSystem.checkEliminations(state.board, state.players);
  }

  public static evaluateVictory(state: GameState): WinConditionResult {
    return WinConditionSystem.checkWinner(state.players);
  }
}

