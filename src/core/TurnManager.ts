import { Player } from './Player';
import { PlayerId } from '../types/game';

export class TurnManager {
  private players: Player[];
  private currentIndex: number = 0;
  private turnCounter: number = 0;

  constructor(players: Player[]) {
    if (players.length < 2) {
      throw new Error('TurnManager requires at least 2 players');
    }
    this.players = players;
    this.currentIndex = 0;
    this.turnCounter = 0;
  }

  public get currentTurn(): number {
    return this.turnCounter;
  }

  public getCurrentPlayer(): Player {
    return this.players[this.currentIndex];
  }

  public getActivePlayers(): Player[] {
    return this.players.filter((p) => !p.isEliminated);
  }

  public getPlayerById(id: PlayerId): Player | null {
    return this.players.find((p) => p.id === id) || null;
  }

  public getAllPlayers(): Player[] {
    return [...this.players];
  }

  /**
   * Advances the turn to the next non-eliminated player.
   * Automatically skips eliminated players.
   * If only one player is remaining, returns that player.
   */
  public advanceTurn(): Player {
    const active = this.getActivePlayers();
    if (active.length <= 1) {
      return this.getCurrentPlayer();
    }

    const previousIndex = this.currentIndex;
    const total = this.players.length;

    for (let offset = 1; offset <= total; offset++) {
      const candidateIndex = (previousIndex + offset) % total;
      const candidatePlayer = this.players[candidateIndex];

      if (!candidatePlayer.isEliminated) {
        this.currentIndex = candidateIndex;
        this.turnCounter++;
        return candidatePlayer;
      }
    }

    return this.getCurrentPlayer();
  }

  public setCurrentPlayerIndex(index: number): void {
    if (index >= 0 && index < this.players.length) {
      this.currentIndex = index;
    }
  }

  public reset(): void {
    this.currentIndex = 0;
    this.turnCounter = 0;
  }

  public clone(clonedPlayers?: Player[]): TurnManager {
    const playersToUse = clonedPlayers || this.players.map((p) => p.clone());
    const copy = new TurnManager(playersToUse);
    copy.currentIndex = this.currentIndex;
    copy.turnCounter = this.turnCounter;
    return copy;
  }
}

