import { SaveManager } from '../storage/SaveManager';
import { SaveGameDataV1 } from '../types/game';

export class Settings {
  private saveManager: SaveManager;

  constructor(saveManager: SaveManager) {
    this.saveManager = saveManager;
  }

  public getSettings(): SaveGameDataV1['settings'] {
    return this.saveManager.getData().settings;
  }

  public async setAudioEnabled(enabled: boolean): Promise<void> {
    await this.saveManager.updateSettings({ audioEnabled: enabled });
  }

  public async setSfxVolume(volume: number): Promise<void> {
    const clamped = Math.max(0, Math.min(1, volume));
    await this.saveManager.updateSettings({ sfxVolume: clamped });
  }

  public async setHapticFeedback(enabled: boolean): Promise<void> {
    await this.saveManager.updateSettings({ hapticFeedback: enabled });
  }
}

