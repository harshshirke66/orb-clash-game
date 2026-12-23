import { PlatformAdapter } from './PlatformAdapter';

export class WebDevelopmentAdapter implements PlatformAdapter {
  private static readonly STORAGE_KEY = 'orb_clash_dev_save_v1';
  private audioEnabled: boolean = true;
  private audioCallbacks: ((enabled: boolean) => void)[] = [];
  private pauseCallbacks: (() => void)[] = [];
  private resumeCallbacks: (() => void)[] = [];

  constructor() {
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('visibilitychange', () => {
        if (typeof document !== 'undefined' && document.hidden) {
          this.pauseCallbacks.forEach((cb) => cb());
        } else {
          this.resumeCallbacks.forEach((cb) => cb());
        }
      });
    }
  }

  public getPlatformName(): 'web' {
    return 'web';
  }

  public async init(): Promise<void> {
    // Development adapter initialization
  }

  public firstFrameReady(): void {
    // Development signal
  }

  public gameReady(): void {
    // Development signal
  }

  public async loadData(): Promise<string | null> {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    try {
      return window.localStorage.getItem(WebDevelopmentAdapter.STORAGE_KEY);
    } catch {
      return null;
    }
  }

  public async saveData(data: string): Promise<void> {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    try {
      window.localStorage.setItem(WebDevelopmentAdapter.STORAGE_KEY, data);
    } catch (err) {
      console.error('[WebDevelopmentAdapter] Failed to persist development save:', err);
    }
  }

  public isAudioEnabled(): boolean {
    return this.audioEnabled;
  }

  public setAudioEnabled(enabled: boolean): void {
    this.audioEnabled = enabled;
    this.audioCallbacks.forEach((cb) => cb(enabled));
  }

  public onAudioEnabledChange(callback: (enabled: boolean) => void): void {
    this.audioCallbacks.push(callback);
  }

  public onPause(callback: () => void): void {
    this.pauseCallbacks.push(callback);
  }

  public onResume(callback: () => void): void {
    this.resumeCallbacks.push(callback);
  }

  public async sendScore(score: number): Promise<void> {
    console.log(`[WebDevelopmentAdapter] Score recorded: ${score}`);
  }
}
