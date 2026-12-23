import Phaser from 'phaser';
import { PlatformAdapter } from '../platform/PlatformAdapter';
import { YouTubePlayablesAdapter } from '../platform/YouTubePlayablesAdapter';
import { WebDevelopmentAdapter } from '../platform/WebDevelopmentAdapter';
import { AndroidAdapter } from '../platform/AndroidAdapter';
import { SaveManager } from '../storage/SaveManager';
import { SoundManager } from '../audio/SoundManager';

export class BootScene extends Phaser.Scene {
  public static readonly KEY = 'BootScene';

  constructor() {
    super(BootScene.KEY);
  }

  public async create(): Promise<void> {
    const { width, height } = this.scale;

    // Fast initial splash screen render
    const bg = this.add.graphics();
    bg.fillStyle(0x070913, 1.0);
    bg.fillRect(0, 0, width, height);

    const title = this.add.text(width / 2, height / 2 - 20, 'ORB CLASH', {
      fontFamily: "'Outfit', system-ui, sans-serif",
      fontSize: '32px',
      fontStyle: '900',
      color: '#FFFFFF'
    }).setOrigin(0.5);

    const subtitle = this.add.text(width / 2, height / 2 + 25, 'CHAIN REACTION', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#00D2FF'
    }).setOrigin(0.5);

    // Wait for custom fonts to load so typography renders crisp with correct metrics
    if (typeof document !== 'undefined' && 'fonts' in document) {
      try {
        await (document as unknown as { fonts: { ready: Promise<unknown> } }).fonts.ready;
      } catch {
        // Fallback gracefully if fonts API is unavailable
      }
    }

    // Platform detection
    let platform: PlatformAdapter;
    const ytAdapter = new YouTubePlayablesAdapter();

    if (ytAdapter.isAvailable() && ytAdapter.isInPlayablesEnv()) {
      platform = ytAdapter;
      console.log('[BootScene] Running in official YouTube Playables environment.');
    } else if (typeof window !== 'undefined' && (window as unknown as { Capacitor?: unknown }).Capacitor) {
      platform = new AndroidAdapter();
      console.log('[BootScene] Running in Capacitor Android environment.');
    } else {
      platform = new WebDevelopmentAdapter();
      console.log('[BootScene] Running in Web Development environment.');
    }

    await platform.init();

    // YouTube Playables Lifecycle: firstFrameReady() MUST be called as soon as initial frame renders
    platform.firstFrameReady();

    const saveManager = new SaveManager(platform);
    new SoundManager(platform, saveManager);

    // Store singletons in registry for cross-scene access
    this.registry.set('platform', platform);
    this.registry.set('saveManager', saveManager);

    // Subtle fade to loading
    this.tweens.add({
      targets: [title, subtitle],
      alpha: 0.8,
      duration: 300,
      onComplete: () => {
        this.scene.start('LoadingScene');
      }
    });
  }
}

