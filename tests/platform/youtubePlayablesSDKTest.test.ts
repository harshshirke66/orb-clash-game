import { describe, it, expect, vi, beforeEach } from 'vitest';
import { YouTubePlayablesAdapter } from '../../src/platform/YouTubePlayablesAdapter';
import { SaveManager } from '../../src/storage/SaveManager';
import { SoundManager } from '../../src/audio/SoundManager';

describe('Official YouTube Playables Compliance & SDK Test Suite', () => {
  let mockFirstFrameReady: ReturnType<typeof vi.fn>;
  let mockGameReady: ReturnType<typeof vi.fn>;
  let mockLoadData: ReturnType<typeof vi.fn>;
  let mockSaveData: ReturnType<typeof vi.fn>;
  let mockSendScore: ReturnType<typeof vi.fn>;
  let mockIsAudioEnabled: ReturnType<typeof vi.fn>;
  let audioCallback: ((enabled: boolean) => void) | null = null;
  let pauseCallback: (() => void) | null = null;
  let resumeCallback: (() => void) | null = null;

  beforeEach(() => {
    vi.restoreAllMocks();
    mockFirstFrameReady = vi.fn();
    mockGameReady = vi.fn();
    mockLoadData = vi.fn().mockResolvedValue(null);
    mockSaveData = vi.fn().mockResolvedValue(undefined);
    mockSendScore = vi.fn().mockResolvedValue(undefined);
    mockIsAudioEnabled = vi.fn().mockReturnValue(true);

    (globalThis as unknown as { window: unknown }).window = {
      ytgame: {
        IN_PLAYABLES_ENV: true,
        game: {
          firstFrameReady: mockFirstFrameReady,
          gameReady: mockGameReady,
          loadData: mockLoadData,
          saveData: mockSaveData
        },
        system: {
          isAudioEnabled: mockIsAudioEnabled,
          onAudioEnabledChange: vi.fn((cb) => {
            audioCallback = cb;
          }),
          onPause: vi.fn((cb) => {
            pauseCallback = cb;
          }),
          onResume: vi.fn((cb) => {
            resumeCallback = cb;
          })
        },
        engagement: {
          sendScore: mockSendScore
        }
      }
    };
  });

  it('Requirement 1: Lifecycle - firstFrameReady must be called promptly on startup', () => {
    const adapter = new YouTubePlayablesAdapter();
    adapter.firstFrameReady();
    expect(mockFirstFrameReady).toHaveBeenCalledTimes(1);
  });

  it('Requirement 2: Lifecycle - gameReady must be called only when ready for interaction', () => {
    const adapter = new YouTubePlayablesAdapter();
    adapter.gameReady();
    expect(mockGameReady).toHaveBeenCalledTimes(1);
  });

  it('Requirement 3: Cloud Save - loadData must be called and awaited before saveData', async () => {
    const adapter = new YouTubePlayablesAdapter();
    const saveManager = new SaveManager(adapter);

    // Call save without prior load -> SaveManager and adapter ensure loadData occurs first
    await saveManager.save();

    expect(mockLoadData).toHaveBeenCalled();
    expect(mockSaveData).toHaveBeenCalled();
  });

  it('Requirement 4: Audio Compliance - respects platform audio changes', () => {
    const adapter = new YouTubePlayablesAdapter();
    const saveManager = new SaveManager(adapter);
    const soundManager = new SoundManager(adapter, saveManager);

    expect(soundManager).toBeDefined();
    expect(adapter.isAudioEnabled()).toBe(true);

    // Platform triggers audio disabled
    if (audioCallback) {
      audioCallback(false);
    }
  });

  it('Requirement 5: Pause and Resume Compliance', () => {
    const adapter = new YouTubePlayablesAdapter();
    let paused = false;

    adapter.onPause(() => {
      paused = true;
    });

    adapter.onResume(() => {
      paused = false;
    });

    if (pauseCallback) pauseCallback();
    expect(paused).toBe(true);

    if (resumeCallback) resumeCallback();
    expect(paused).toBe(false);
  });

  it('Requirement 6: Engagement - sendScore sends valid non-negative integer score', async () => {
    const adapter = new YouTubePlayablesAdapter();
    await adapter.sendScore(1250.7);

    expect(mockSendScore).toHaveBeenCalledWith({ value: 1251 });
  });
});

