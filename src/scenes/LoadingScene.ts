import Phaser from 'phaser';
import { PlatformAdapter } from '../platform/PlatformAdapter';
import { SaveManager } from '../storage/SaveManager';

export class LoadingScene extends Phaser.Scene {
  public static readonly KEY = 'LoadingScene';

  constructor() {
    super(LoadingScene.KEY);
  }

  public async create(): Promise<void> {
    const { width, height } = this.scale;

    // Background
    const bg = this.add.graphics();
    bg.fillStyle(0x070913, 1.0);
    bg.fillRect(0, 0, width, height);

    // Header
    this.add.text(width / 2, height * 0.40, 'ORB CLASH', {
      fontFamily: 'system-ui, -apple-system, sans-serif',
      fontSize: '28px',
      fontStyle: '900',
      color: '#FFFFFF'
    }).setOrigin(0.5);

    const statusText = this.add.text(width / 2, height * 0.47, 'SYNCING DATA...', {
      fontFamily: 'system-ui, -apple-system, sans-serif',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#00D2FF'
    }).setOrigin(0.5);

    // Progress bar
    const barWidth = Math.min(260, width - 80);
    const barHeight = 8;
    const barX = (width - barWidth) / 2;
    const barY = height * 0.52;

    const barBg = this.add.graphics();
    barBg.fillStyle(0x1a233a, 1.0);
    barBg.fillRoundedRect(barX, barY, barWidth, barHeight, 4);

    const barFill = this.add.graphics();
    barFill.fillStyle(0x00D2FF, 1.0);
    barFill.fillRoundedRect(barX, barY, 20, barHeight, 4);

    // Animate loading bar
    this.tweens.addCounter({
      from: 20,
      to: barWidth,
      duration: 400,
      onUpdate: (tween) => {
        const val = Number(tween.getValue() || 0);
        barFill.clear();
        barFill.fillStyle(0x00D2FF, 1.0);
        barFill.fillRoundedRect(barX, barY, val, barHeight, 4);
      }
    });

    const platform = this.registry.get('platform') as PlatformAdapter;
    const saveManager = this.registry.get('saveManager') as SaveManager;

    // Await cloud save data before allowing interaction
    if (saveManager) {
      await saveManager.load();
    }

    statusText.setText('READY');

    // YouTube Playables Lifecycle: gameReady() MUST be called ONLY when loading is finished
    // and the player can actually interact with the game.
    if (platform) {
      platform.gameReady();
    }

    this.time.delayedCall(200, () => {
      this.scene.start('MenuScene');
    });
  }
}
