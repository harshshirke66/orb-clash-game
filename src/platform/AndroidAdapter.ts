import { PlatformAdapter } from './PlatformAdapter';

export class AndroidAdapter implements PlatformAdapter {
  private static readonly STORAGE_KEY = 'orb_clash_android_save_v1';
  private audioEnabled: boolean = true;
  private audioCallbacks: ((enabled: boolean) => void)[] = [];
  private pauseCallbacks: (() => void)[] = [];
  private resumeCallbacks: (() => void)[] = [];

  public getPlatformName(): 'android' {
    return 'android';
  }

  public async init(): Promise<void> {
    if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
      document.addEventListener('pause', () => this.pauseCallbacks.forEach((cb) => cb()), false);
      document.addEventListener('resume', () => this.resumeCallbacks.forEach((cb) => cb()), false);
    }
  }

  public firstFrameReady(): void {}

  public gameReady(): void {}

  public async loadData(): Promise<string | null> {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    return window.localStorage.getItem(AndroidAdapter.STORAGE_KEY);
  }

  public async saveData(data: string): Promise<void> {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.setItem(AndroidAdapter.STORAGE_KEY, data);
  }

  public isAudioEnabled(): boolean {
    return this.audioEnabled;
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
    console.log(`[AndroidAdapter] Score recorded: ${score}`);
  }
}
