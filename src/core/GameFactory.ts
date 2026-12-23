import { Board } from './Board';
import { Player } from './Player';
import { TurnManager } from './TurnManager';
import { GameStatistics } from '../systems/GameStatistics';
import { GameState } from './GameState';
import { GameEngine } from './GameEngine';
import { AIDifficulty, PlayerConfig } from '../types/game';
import { DEFAULT_PLAYER_COLORS } from '../config/playerConfig';
import { GAME_CONFIG } from '../config/gameConfig';

export class GameFactory {
  public static createLocalMultiplayerGame(
    playerCount: number = 2,
    rows: number = GAME_CONFIG.BOARD_ROWS,
    cols: number = GAME_CONFIG.BOARD_COLS
  ): GameEngine {
    const clampedCount = Math.min(Math.max(playerCount, GAME_CONFIG.MIN_PLAYERS), GAME_CONFIG.MAX_PLAYERS);
    const configs: PlayerConfig[] = [];

    for (let i = 0; i < clampedCount; i++) {
      const color = DEFAULT_PLAYER_COLORS[i];
      configs.push({
        id: i + 1,
        name: `Player ${i + 1}`,
        colorName: color,
        isAI: false
      });
    }

    return this.createCustomGame(configs, rows, cols);
  }

  public static createVsAIGame(
    difficulty: AIDifficulty = 'medium',
    aiCount: number = 1,
    rows: number = GAME_CONFIG.BOARD_ROWS,
    cols: number = GAME_CONFIG.BOARD_COLS
  ): GameEngine {
    const totalPlayers = Math.min(Math.max(aiCount + 1, 2), 4);
    const configs: PlayerConfig[] = [];

    // Human player is Player 1 (Red)
    configs.push({
      id: 1,
      name: 'Player 1 (You)',
      colorName: DEFAULT_PLAYER_COLORS[0],
      isAI: false
    });

    for (let i = 1; i < totalPlayers; i++) {
      configs.push({
        id: i + 1,
        name: `AI ${i} (${difficulty.toUpperCase()})`,
        colorName: DEFAULT_PLAYER_COLORS[i],
        isAI: true,
        aiDifficulty: difficulty
      });
    }

    return this.createCustomGame(configs, rows, cols);
  }

  public static createCustomGame(
    playerConfigs: PlayerConfig[],
    rows: number = GAME_CONFIG.BOARD_ROWS,
    cols: number = GAME_CONFIG.BOARD_COLS
  ): GameEngine {
    const board = new Board(rows, cols);
    const players = playerConfigs.map((cfg) => new Player(cfg));
    const turnManager = new TurnManager(players);
    const statistics = new GameStatistics(players.map((p) => p.id));
    const state = new GameState(board, players, turnManager, statistics);

    return new GameEngine(state);
  }
}
