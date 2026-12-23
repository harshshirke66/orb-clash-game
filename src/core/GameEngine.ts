import { GameState } from './GameState';
import { Player } from './Player';
import { CellCoord, MoveResult } from '../types/game';
import { MoveValidator } from '../systems/MoveValidator';
import { ExplosionResolver, ExplosionResolutionResult } from '../systems/ExplosionResolver';
import { EliminationSystem } from '../systems/EliminationSystem';
import { WinConditionSystem } from '../systems/WinConditionSystem';

export class GameEngine {
  private state: GameState;

  constructor(state: GameState) {
    this.state = state;
  }

  public getState(): GameState {
    return this.state;
  }

  public getCurrentPlayer(): Player {
    return this.state.turnManager.getCurrentPlayer();
  }

  public getLegalMoves(player?: Player): CellCoord[] {
    const targetPlayer = player || this.getCurrentPlayer();
    if (this.state.isGameOver || targetPlayer.isEliminated) {
      return [];
    }

    const legal: CellCoord[] = [];
    const cells = this.state.board.getAllCells();
    for (const cell of cells) {
      if (cell.isEmpty() || cell.isOwnedBy(targetPlayer.id)) {
        legal.push({ row: cell.row, col: cell.col });
      }
    }
    return legal;
  }

  /**
   * Executes a move on the board for the specified player at the target coordinates.
   * If the move is invalid, returns valid: false with reason and does NOT advance the turn.
   */
  public makeMove(player: Player, target: CellCoord): MoveResult {
    // 1. Validation
    const validation = MoveValidator.validate(this.state.board, player, target, this.state.isGameOver);
    if (!validation.isValid) {
      return {
        valid: false,
        reason: validation.reason,
        targetCell: target,
        playerId: player.id
      };
    }

    const cell = this.state.board.getCell(target.row, target.col);
    if (!cell) {
      return {
        valid: false,
        reason: 'Target cell does not exist',
        targetCell: target,
        playerId: player.id
      };
    }

    // 2. Mark player has played
    player.markPlayed();

    // 3. Add orb to the target cell
    cell.addOrb(player.id, 1);

    // 4. Resolve explosions if critical mass is reached
    let resolution: ExplosionResolutionResult = {
      steps: [],
      totalExplosions: 0,
      cellsCaptured: 0,
      stabilized: true,
      iterationCount: 0
    };

    if (cell.canExplode()) {
      resolution = ExplosionResolver.resolve(this.state.board);
    }

    // 5. Evaluate player eliminations
    const eliminatedPlayerIds = EliminationSystem.checkEliminations(this.state.board, this.state.players);

    // 6. Check for victory
    const winResult = WinConditionSystem.checkWinner(this.state.players);

    // 7. Update statistics
    this.state.statistics.recordMove(
      player.id,
      resolution.totalExplosions,
      resolution.steps.length,
      resolution.cellsCaptured
    );

    // 8. Handle game over vs turn progression
    if (winResult.isGameOver) {
      this.state.isGameOver = true;
      this.state.winnerId = winResult.winnerId;
      this.state.statistics.finishGame(winResult.winnerId);
    } else {
      this.state.turnManager.advanceTurn();
    }

    return {
      valid: true,
      targetCell: target,
      playerId: player.id,
      explosionsTriggered: resolution.steps.length > 0,
      explosionSteps: resolution.steps,
      eliminatedPlayerIds,
      winnerId: this.state.winnerId,
      isGameOver: this.state.isGameOver
    };
  }

  /**
   * Clones the game state and performs the move on the clone.
   * Guaranteed not to modify the actual game engine state.
   */
  public simulateMove(player: Player, target: CellCoord): { simulatedState: GameState; result: MoveResult } {
    const clonedState = this.state.clone();
    const clonedEngine = new GameEngine(clonedState);
    const clonedPlayer = clonedState.players.find((p) => p.id === player.id) || clonedState.turnManager.getCurrentPlayer();
    const result = clonedEngine.makeMove(clonedPlayer, target);
    return {
      simulatedState: clonedState,
      result
    };
  }

  public restart(): void {
    this.state.reset();
  }
}

