import { Player } from '../core/Player';
import { PlayerId } from '../types/game';

export interface WinConditionResult {
  isGameOver: boolean;
  winnerId: PlayerId | null;
  winner: Player | null;
}

export class WinConditionSystem {
  /**
   * Checks whether the game has concluded and who the winner is.
   * A game is won when exactly 1 active (non-eliminated) player remains,
   * provided that at least one other player has had a chance to play and was eliminated.
   */
  public static checkWinner(players: Player[]): WinConditionResult {
    const activePlayers = players.filter((p) => !p.isEliminated);
    const playedPlayers = players.filter((p) => p.hasPlayed);

    // If less than 2 players have ever played, game cannot be over yet
    if (playedPlayers.length < 2) {
      return {
        isGameOver: false,
        winnerId: null,
        winner: null
      };
    }

    if (activePlayers.length === 1) {
      const winner = activePlayers[0];
      return {
        isGameOver: true,
        winnerId: winner.id,
        winner
      };
    }

    if (activePlayers.length === 0) {
      // Extremely rare draw condition (both eliminated in catastrophic mutual chain reaction)
      return {
        isGameOver: true,
        winnerId: null,
        winner: null
      };
    }

    return {
      isGameOver: false,
      winnerId: null,
      winner: null
    };
  }
}

