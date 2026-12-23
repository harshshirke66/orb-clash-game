import { PlatformAdapter } from './PlatformAdapter';

declare global {
  interface Window {
    ytgame?: {
      IN_PLAYABLES_ENV?: boolean;
      game?: {
        firstFrameReady: () => void;
        gameReady: () => void;
        loadData: () => Promise<string>;
        saveData: (data: string) => Promise<void>;
      };
      system?: {
        isAudioEnabled: () => boolean;
        onAudioEnabledChange: (callback: (isAudioEnabled: boolean) => void) => void;
        onPause: (callback: () => void) => void;
        onResume: (callback: () => void) => void;
      };
      engagement?: {
        sendScore: (params: { value: number }) => Promise<void>;
      };
    };
  }
}

export class YouTubePlayablesAdapter implements PlatformAdapter {
  private hasLoadedData: boolean = false;
  private isSaving: boolean = false;
  private queuedSaveData: string | null = null;

  public getPlatformName(): 'youtube' {
    return 'youtube';
  }

  public async init(): Promise<void> {
    if (!this.isAvailable()) {
      console.warn('[YouTubePlayablesAdapter] ytgame SDK is not present in global window.');
    }
  }

  public isAvailable(): boolean {
    return typeof window !== 'undefined' && !!window.ytgame && !!window.ytgame.game;
  }

  public isInPlayablesEnv(): boolean {
    return typeof window !== 'undefined' && !!window.ytgame?.IN_PLAYABLES_ENV;
  }

  public firstFrameReady(): void {
    if (this.isAvailable() && window.ytgame?.game?.firstFrameReady) {
      try {
        window.ytgame.game.firstFrameReady();
      } catch (err) {
        console.error('[YouTubePlayablesAdapter] firstFrameReady error:', err);
      }
    }
  }

  public gameReady(): void {
    if (this.isAvailable() && window.ytgame?.game?.gameReady) {
      try {
        window.ytgame.game.gameReady();
      } catch (err) {
        console.error('[YouTubePlayablesAdapter] gameReady error:', err);
      }
    }
  }

  public async loadData(): Promise<string | null> {
    if (!this.isAvailable() || !window.ytgame?.game?.loadData) {
      this.hasLoadedData = true;
      return null;
    }

    try {
      const data = await window.ytgame.game.loadData();
      this.hasLoadedData = true;
      return data || null;
    } catch (err) {
      console.error('[YouTubePlayablesAdapter] loadData failed:', err);
      this.hasLoadedData = true; // Mark loaded even on error to allow graceful recovery
      return null;
    }
  }

  public async saveData(data: string): Promise<void> {
    // Mandated rule: loadData() must be called and resolved before saveData()
    if (!this.hasLoadedData) {
      console.warn('[YouTubePlayablesAdapter] Pre-emptively calling loadData() before first saveData()');
      await this.loadData();
    }

    if (!this.isAvailable() || !window.ytgame?.game?.saveData) {
      return;
    }

    // Prevent conflicting concurrent save operations
    if (this.isSaving) {
      this.queuedSaveData = data;
      return;
    }

    this.isSaving = true;
    try {
      await window.ytgame.game.saveData(data);
    } catch (err) {
      console.error('[YouTubePlayablesAdapter] saveData failed:', err);
    } finally {
      this.isSaving = false;
      if (this.queuedSaveData !== null) {
        const nextData = this.queuedSaveData;
        this.queuedSaveData = null;
        await this.saveData(nextData);
      }
    }
  }

  public isAudioEnabled(): boolean {
    if (this.isAvailable() && window.ytgame?.system?.isAudioEnabled) {
      try {
        return window.ytgame.system.isAudioEnabled();
      } catch (err) {
        console.error('[YouTubePlayablesAdapter] isAudioEnabled error:', err);
      }
    }
    return true;
  }

  public onAudioEnabledChange(callback: (enabled: boolean) => void): void {
    if (this.isAvailable() && window.ytgame?.system?.onAudioEnabledChange) {
      try {
        window.ytgame.system.onAudioEnabledChange(callback);
      } catch (err) {
        console.error('[YouTubePlayablesAdapter] onAudioEnabledChange registration error:', err);
      }
    }
  }

  public onPause(callback: () => void): void {
    if (this.isAvailable() && window.ytgame?.system?.onPause) {
      try {
        window.ytgame.system.onPause(callback);
      } catch (err) {
        console.error('[YouTubePlayablesAdapter] onPause registration error:', err);
      }
    }
  }

  public onResume(callback: () => void): void {
    if (this.isAvailable() && window.ytgame?.system?.onResume) {
      try {
        window.ytgame.system.onResume(callback);
      } catch (err) {
        console.error('[YouTubePlayablesAdapter] onResume registration error:', err);
      }
    }
  }

  public async sendScore(score: number): Promise<void> {
    if (!this.isAvailable() || !window.ytgame?.engagement?.sendScore) {
      return;
    }

    try {
      await window.ytgame.engagement.sendScore({ value: Math.max(0, Math.round(score)) });
    } catch (err) {
      console.error('[YouTubePlayablesAdapter] sendScore failed:', err);
    }
  }
}

