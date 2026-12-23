export interface PlatformAdapter {
  getPlatformName(): 'youtube' | 'web' | 'android';
  init(): Promise<void>;
  firstFrameReady(): void;
  gameReady(): void;
  loadData(): Promise<string | null>;
  saveData(data: string): Promise<void>;
  isAudioEnabled(): boolean;
  onAudioEnabledChange(callback: (enabled: boolean) => void): void;
  onPause(callback: () => void): void;
  onResume(callback: () => void): void;
  sendScore(score: number): Promise<void>;
}

