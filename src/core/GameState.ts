import { Board } from './Board';
import { Player } from './Player';
import { TurnManager } from './TurnManager';
import { GameStatistics } from '../systems/GameStatistics';
import { PlayerId } from '../types/game';

export class GameState {
  public board: Board;
  public players: Player[];
  public turnManager: TurnManager;
  public statistics: GameStatistics;
  public isGameOver: boolean;
  public winnerId: PlayerId | null;

  constructor(board: Board, players: Player[], turnManager: TurnManager, statistics: GameStatistics) {
    this.board = board;
    this.players = players;
    this.turnManager = turnManager;
    this.statistics = statistics;
    this.isGameOver = false;
    this.winnerId = null;
  }

  public clone(): GameState {
    const clonedBoard = this.board.clone();
    const clonedPlayers = this.players.map((p) => p.clone());
    const clonedTurnManager = this.turnManager.clone(clonedPlayers);
    const clonedStats = new GameStatistics(clonedPlayers.map((p) => p.id));

    const clonedState = new GameState(clonedBoard, clonedPlayers, clonedTurnManager, clonedStats);
    clonedState.isGameOver = this.isGameOver;
    clonedState.winnerId = this.winnerId;
    return clonedState;
  }

  public reset(): void {
    this.board.reset();
    for (const player of this.players) {
      player.reset();
    }
    this.turnManager.reset();
    this.statistics.reset(this.players.map((p) => p.id));
    this.isGameOver = false;
    this.winnerId = null;
  }
}

