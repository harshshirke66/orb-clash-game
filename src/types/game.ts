export type PlayerId = number;

export type PlayerColorName = 'red' | 'blue' | 'green' | 'yellow';

export interface PlayerColorDef {
  name: PlayerColorName;
  hex: string;
  rgb: number;
  glowHex: string;
  darkHex: string;
}

export type AIDifficulty = 'easy' | 'medium' | 'hard';

export type GameMode = 'local_multiplayer' | 'vs_ai';

export interface PlayerConfig {
  id: PlayerId;
  name: string;
  colorName: PlayerColorName;
  isAI: boolean;
  aiDifficulty?: AIDifficulty;
}

export interface PlayerState {
  id: PlayerId;
  name: string;
  colorName: PlayerColorName;
  colorHex: string;
  colorRgb: number;
  isAI: boolean;
  aiDifficulty?: AIDifficulty;
  hasPlayed: boolean;
  isEliminated: boolean;
  score: number;
}

export type CellPositionType = 'corner' | 'edge' | 'centre';

export interface CellCoord {
  row: number;
  col: number;
}

export interface CellSnapshot {
  row: number;
  col: number;
  orbCount: number;
  ownerId: PlayerId | null;
  criticalMass: number;
}

export interface MoveResult {
  valid: boolean;
  reason?: string;
  targetCell?: CellCoord;
  playerId?: PlayerId;
  explosionsTriggered?: boolean;
  explosionSteps?: ExplosionStep[];
  eliminatedPlayerIds?: PlayerId[];
  winnerId?: PlayerId | null;
  isGameOver?: boolean;
}

export interface ExplosionTransfer {
  from: CellCoord;
  to: CellCoord;
  explodingPlayerId: PlayerId;
}

export interface ExplosionStep {
  stepIndex: number;
  explodingCells: CellCoord[];
  transfers: ExplosionTransfer[];
  boardSnapshotAfterStep: CellSnapshot[][];
  newCriticalCells: CellCoord[];
}

export interface GameStats {
  totalMoves: number;
  totalExplosions: number;
  maxChainReaction: number;
  playerMoves: Record<PlayerId, number>;
  playerExplosions: Record<PlayerId, number>;
  playerCellsCaptured: Record<PlayerId, number>;
  startTime: number;
  endTime?: number;
  durationSeconds: number;
  winnerId?: PlayerId | null;
}

export interface SaveGameDataV1 {
  version: 1;
  timestamp: number;
  settings: {
    audioEnabled: boolean;
    sfxVolume: number;
    musicVolume: number;
    hapticFeedback: boolean;
    highContrastMode: boolean;
    boardTheme: 'neon_dark' | 'cyber_blue' | 'deep_void';
  };
  statistics: {
    gamesPlayed: number;
    gamesWon: number;
    totalMoves: number;
    totalExplosions: number;
    highestChainReaction: number;
    winRate: number;
  };
  bestScores: {
    maxChain: number;
    fastestWinSeconds: number;
    highestScore: number;
  };
}

