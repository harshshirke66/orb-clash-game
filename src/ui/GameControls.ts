import Phaser from 'phaser';
import { SoundManager } from '../audio/SoundManager';
import { SaveManager } from '../storage/SaveManager';

export class GameControls {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private saveManager: SaveManager;

  constructor(scene: Phaser.Scene, saveManager: SaveManager) {
    this.scene = scene;
    this.saveManager = saveManager;
    this.container = this.scene.add.container(0, 0);
  }

  public create(
    width: number,
    height: number,
    onPauseClick: () => void,
    onRestartClick: () => void
  ): Phaser.GameObjects.Container {
    this.container.removeAll(true);

    const barY = height - 52;
    const barWidth = Math.min(360, width - 48);
    const barX = (width - barWidth) / 2;

    const bg = this.scene.add.graphics();
    bg.fillStyle(0x0c1120, 0.85);
    bg.fillRoundedRect(barX, barY, barWidth, 42, 12);
    bg.lineStyle(1, 0x1f2c47, 0.7);
    bg.strokeRoundedRect(barX, barY, barWidth, 42, 12);
    this.container.add(bg);

    // Mute/Unmute Quick Toggle
    const soundEnabled = this.saveManager.getData().settings.audioEnabled;
    const soundBtn = this.createButton(
      barX + 60,
      barY + 21,
      soundEnabled ? 'AUDIO: ON' : 'AUDIO: OFF',
      () => {
        const next = !this.saveManager.getData().settings.audioEnabled;
        this.saveManager.updateSettings({ audioEnabled: next });
        this.create(width, height, onPauseClick, onRestartClick);
      }
    );
    this.container.add(soundBtn);

    // Quick Restart
    const restartBtn = this.createButton(
      barX + barWidth / 2,
      barY + 21,
      'RESTART',
      onRestartClick
    );
    this.container.add(restartBtn);

    // Pause / Menu
    const pauseBtn = this.createButton(
      barX + barWidth - 60,
      barY + 21,
      'PAUSE',
      onPauseClick
    );
    this.container.add(pauseBtn);

    return this.container;
  }

  private createButton(
    x: number,
    y: number,
    label: string,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const btn = this.scene.add.container(x, y);

    const txt = this.scene.add.text(0, 0, label, {
      fontFamily: 'system-ui, -apple-system, sans-serif',
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#8e9bb0'
    }).setOrigin(0.5);
    btn.add(txt);

    const zone = this.scene.add.zone(0, 0, 85, 36);
    zone.setInteractive({ useHandCursor: true });
    zone.on('pointerdown', () => {
      SoundManager.getInstance()?.playButton();
      onClick();
    });
    zone.on('pointerover', () => {
      txt.setColor('#00d2ff');
    });
    zone.on('pointerout', () => {
      txt.setColor('#8e9bb0');
    });
    btn.add(zone);

    return btn;
  }

  public destroy(): void {
    this.container.destroy();
  }
}

