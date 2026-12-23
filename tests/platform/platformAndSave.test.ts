import { describe, it, expect, vi, beforeEach } from 'vitest';
import { YouTubePlayablesAdapter } from '../../src/platform/YouTubePlayablesAdapter';
import { WebDevelopmentAdapter } from '../../src/platform/WebDevelopmentAdapter';
import { SaveManager } from '../../src/storage/SaveManager';
import { GameStats } from '../../src/types/game';

describe('Platform & Save System', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('YouTubePlayablesAdapter correctly delegates to window.ytgame SDK', async () => {
    const mockFirstFrame = vi.fn();
    const mockGameReady = vi.fn();
    const mockLoadData = vi.fn().mockResolvedValue('{"version": 1}');
    const mockSaveData = vi.fn().mockResolvedValue(undefined);
    const mockSendScore = vi.fn().mockResolvedValue(undefined);
    const mockIsAudio = vi.fn().mockReturnValue(true);

    (globalThis as unknown as { window: unknown }).window = {
      ytgame: {
        IN_PLAYABLES_ENV: true,
        game: {
          firstFrameReady: mockFirstFrame,
          gameReady: mockGameReady,
          loadData: mockLoadData,
          saveData: mockSaveData
        },
        system: {
          isAudioEnabled: mockIsAudio,
          onAudioEnabledChange: vi.fn(),
          onPause: vi.fn(),
          onResume: vi.fn()
        },
        engagement: {
          sendScore: mockSendScore
        }
      }
    };

    const adapter = new YouTubePlayablesAdapter();
    expect(adapter.getPlatformName()).toBe('youtube');
    expect(adapter.isInPlayablesEnv()).toBe(true);

    adapter.firstFrameReady();
    expect(mockFirstFrame).toHaveBeenCalled();

    adapter.gameReady();
    expect(mockGameReady).toHaveBeenCalled();

    const data = await adapter.loadData();
    expect(data).toBe('{"version": 1}');
    expect(mockLoadData).toHaveBeenCalled();

    await adapter.saveData('{"version": 1, "test": true}');
    expect(mockSaveData).toHaveBeenCalledWith('{"version": 1, "test": true}');

    await adapter.sendScore(1500);
    expect(mockSendScore).toHaveBeenCalledWith({ value: 1500 });
  });

  it('SaveManager handles corrupted JSON by falling back to default schema', async () => {
    const mockPlatform = new WebDevelopmentAdapter();
    vi.spyOn(mockPlatform, 'loadData').mockResolvedValue('invalid-corrupted-json{{{}');

    const saveManager = new SaveManager(mockPlatform);
    const loadedData = await saveManager.load();

    expect(loadedData.version).toBe(1);
    expect(loadedData.statistics.gamesPlayed).toBe(0);
    expect(loadedData.settings.boardTheme).toBe('neon_dark');
  });

  it('SaveManager records game statistics and best scores correctly', async () => {
    const mockPlatform = new WebDevelopmentAdapter();
    vi.spyOn(mockPlatform, 'loadData').mockResolvedValue(null);
    const saveSpy = vi.spyOn(mockPlatform, 'saveData').mockResolvedValue();

    const saveManager = new SaveManager(mockPlatform);
    await saveManager.load();

    const mockStats: GameStats = {
      totalMoves: 14,
      totalExplosions: 8,
      maxChainReaction: 4,
      playerMoves: { 1: 7, 2: 7 },
      playerExplosions: { 1: 5, 2: 3 },
      playerCellsCaptured: { 1: 4, 2: 2 },
      startTime: Date.now() - 30000,
      endTime: Date.now(),
      durationSeconds: 30,
      winnerId: 1
    };

    await saveManager.recordGameResult(mockStats, true);

    const data = saveManager.getData();
    expect(data.statistics.gamesPlayed).toBe(1);
    expect(data.statistics.gamesWon).toBe(1);
    expect(data.statistics.winRate).toBe(100);
    expect(data.bestScores.maxChain).toBe(4);
    expect(data.bestScores.fastestWinSeconds).toBe(30);
    expect(saveSpy).toHaveBeenCalled();
  });
});

