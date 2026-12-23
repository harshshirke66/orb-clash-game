import { SaveGameDataV1 } from '../types/game';

export const DEFAULT_SAVE_DATA: SaveGameDataV1 = {
  version: 1,
  timestamp: Date.now(),
  settings: {
    audioEnabled: true,
    sfxVolume: 0.8,
    musicVolume: 0.5,
    hapticFeedback: true,
    highContrastMode: false,
    boardTheme: 'neon_dark'
  },
  statistics: {
    gamesPlayed: 0,
    gamesWon: 0,
    totalMoves: 0,
    totalExplosions: 0,
    highestChainReaction: 0,
    winRate: 0
  },
  bestScores: {
    maxChain: 0,
    fastestWinSeconds: 9999,
    highestScore: 0
  }
};

export function isValidSaveData(data: unknown): data is SaveGameDataV1 {
  if (!data || typeof data !== 'object') return false;
  const candidate = data as Partial<SaveGameDataV1>;
  return (
    candidate.version === 1 &&
    typeof candidate.settings === 'object' &&
    typeof candidate.statistics === 'object' &&
    typeof candidate.bestScores === 'object'
  );
}

export function migrateOrFillDefaults(rawData: unknown): SaveGameDataV1 {
  if (!rawData || typeof rawData !== 'object') {
    return { ...DEFAULT_SAVE_DATA, timestamp: Date.now() };
  }

  const obj = rawData as Record<string, unknown>;

  // If already valid version 1
  if (obj.version === 1 && isValidSaveData(obj)) {
    return obj;
  }

  // Create migrated structure with default fallbacks
  return {
    version: 1,
    timestamp: Date.now(),
    settings: {
      ...DEFAULT_SAVE_DATA.settings,
      ...(obj.settings as object || {})
    },
    statistics: {
      ...DEFAULT_SAVE_DATA.statistics,
      ...(obj.statistics as object || {})
    },
    bestScores: {
      ...DEFAULT_SAVE_DATA.bestScores,
      ...(obj.bestScores as object || {})
    }
  };
}

