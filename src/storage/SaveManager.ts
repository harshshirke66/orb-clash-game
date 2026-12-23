import { PlatformAdapter } from '../platform/PlatformAdapter';
import { GameStats, SaveGameDataV1 } from '../types/game';
import { DEFAULT_SAVE_DATA, migrateOrFillDefaults } from './SaveSchema';

export class SaveManager {
  private platform: PlatformAdapter;
  private currentData: SaveGameDataV1;
  private isLoaded: boolean = false;
  private pendingSave: boolean = false;

  constructor(platform: PlatformAdapter) {
    this.platform = platform;
    this.currentData = { ...DEFAULT_SAVE_DATA };
  }

  public getData(): SaveGameDataV1 {
    return this.currentData;
  }

  public async load(): Promise<SaveGameDataV1> {
    try {
      const raw = await this.platform.loadData();
      if (!raw) {
        this.currentData = { ...DEFAULT_SAVE_DATA, timestamp: Date.now() };
      } else {
        try {
          const parsed = JSON.parse(raw);
          this.currentData = migrateOrFillDefaults(parsed);
        } catch (jsonErr) {
          console.warn('[SaveManager] Corrupted save data JSON, resetting to defaults:', jsonErr);
          this.currentData = { ...DEFAULT_SAVE_DATA, timestamp: Date.now() };
        }
      }
    } catch (err) {
      console.error('[SaveManager] Platform load failed:', err);
      this.currentData = { ...DEFAULT_SAVE_DATA, timestamp: Date.now() };
    } finally {
      this.isLoaded = true;
    }

    return this.currentData;
  }

  public async save(): Promise<void> {
    if (!this.isLoaded) {
      console.warn('[SaveManager] Save aborted: load() must finish before first save().');
      await this.load();
    }

    if (this.pendingSave) {
      return;
    }

    this.pendingSave = true;
    try {
      this.currentData.timestamp = Date.now();
      const serialized = JSON.stringify(this.currentData);
      await this.platform.saveData(serialized);
    } catch (err) {
      console.error('[SaveManager] Save failed:', err);
    } finally {
      this.pendingSave = false;
    }
  }

  public async recordGameResult(stats: GameStats, isPlayerWinner: boolean): Promise<void> {
    const s = this.currentData.statistics;
    s.gamesPlayed++;
    if (isPlayerWinner) {
      s.gamesWon++;
    }
    s.winRate = Math.round((s.gamesWon / s.gamesPlayed) * 100);
    s.totalMoves += stats.totalMoves;
    s.totalExplosions += stats.totalExplosions;
    if (stats.maxChainReaction > s.highestChainReaction) {
      s.highestChainReaction = stats.maxChainReaction;
    }

    // Best scores
    const b = this.currentData.bestScores;
    if (stats.maxChainReaction > b.maxChain) {
      b.maxChain = stats.maxChainReaction;
    }
    if (isPlayerWinner && stats.durationSeconds < b.fastestWinSeconds) {
      b.fastestWinSeconds = stats.durationSeconds;
    }

    // Score calculation
    const calculatedScore = (isPlayerWinner ? 1000 : 200) + stats.totalExplosions * 15 + stats.maxChainReaction * 50;
    if (calculatedScore > b.highestScore) {
      b.highestScore = calculatedScore;
    }

    // Submit high score to platform if applicable
    if (isPlayerWinner) {
      await this.platform.sendScore(calculatedScore);
    }

    await this.save();
  }

  public async updateSettings(newSettings: Partial<SaveGameDataV1['settings']>): Promise<void> {
    this.currentData.settings = {
      ...this.currentData.settings,
      ...newSettings
    };
    await this.save();
  }
}

