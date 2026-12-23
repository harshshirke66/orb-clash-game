import Phaser from 'phaser';
import { Player } from '../core/Player';
import { Board } from '../core/Board';
import { PlayerIndicator } from './PlayerIndicator';
import { PLAYER_COLORS } from '../config/playerConfig';
import { SoundManager } from '../audio/SoundManager';
import { GameStats } from '../types/game';

export class HUD {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private playerIndicator: PlayerIndicator;

  // Header Elements
  private moveCountText!: Phaser.GameObjects.Text;
  private turnBannerBg!: Phaser.GameObjects.Graphics;
  private turnBannerText!: Phaser.GameObjects.Text;

  private onPauseClickCallback?: () => void;
  private isLandscape: boolean = false;
  private sidebarWidth: number = 300;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.container = this.scene.add.container(0, 0);
    this.playerIndicator = new PlayerIndicator(scene);
  }

  public setOnPauseClick(callback: () => void): void {
    this.onPauseClickCallback = callback;
  }

  public create(width: number, height: number): void {
    this.container.removeAll(true);
    this.isLandscape = width > height * 1.05;
    this.sidebarWidth = Math.min(320, Math.max(260, Math.floor(width * 0.30)));

    if (this.isLandscape) {
      this.createLandscapeHUD(height);
    } else {
      this.createPortraitHUD(width, height);
    }
  }

  private createLandscapeHUD(height: number): void {
    // 1. Sleek Frosted Cyber Sidebar Chassis
    const sb = this.scene.add.graphics();
    sb.fillStyle(0x070c18, 0.96);
    sb.fillRect(0, 0, this.sidebarWidth, height);
    sb.lineStyle(1.5, 0x1a2744, 0.9);
    sb.lineBetween(this.sidebarWidth, 0, this.sidebarWidth, height);
    this.container.add(sb);

    // 2. Title & Subtitle
    const title = this.scene.add.text(24, 20, 'ORB CLASH', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '22px',
      fontStyle: '900',
      color: '#FFFFFF'
    });
    this.container.add(title);

    const subtitle = this.scene.add.text(24, 46, 'CHAIN REACTION', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#00d2ff',
      letterSpacing: 1.5
    });
    this.container.add(subtitle);

    // 3. Move Counter Badge Pill
    const movePill = this.scene.add.graphics();
    movePill.fillStyle(0x101a30, 0.85);
    movePill.fillRoundedRect(this.sidebarWidth - 92, 22, 74, 24, 12);
    movePill.lineStyle(1.2, 0x24395c, 0.9);
    movePill.strokeRoundedRect(this.sidebarWidth - 92, 22, 74, 24, 12);
    this.container.add(movePill);

    this.moveCountText = this.scene.add.text(this.sidebarWidth - 55, 34, 'MOVE 1', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#94a3b8',
      letterSpacing: 1
    }).setOrigin(0.5);
    this.container.add(this.moveCountText);

    // 4. Hero Turn Banner Container
    this.turnBannerBg = this.scene.add.graphics();
    this.container.add(this.turnBannerBg);

    this.turnBannerText = this.scene.add.text(this.sidebarWidth / 2, 88, '', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '13px',
      fontStyle: '800',
      color: '#FFFFFF',
      letterSpacing: 1.0
    }).setOrigin(0.5);
    this.container.add(this.turnBannerText);

    // 5. Bottom Pause / Menu Button
    const btnY = height - 42;
    const btnW = this.sidebarWidth - 36;
    const pauseBtn = this.scene.add.container(this.sidebarWidth / 2, btnY);

    const pauseBg = this.scene.add.graphics();
    pauseBg.fillStyle(0x0f192c, 0.95);
    pauseBg.fillRoundedRect(-btnW / 2, -19, btnW, 38, 10);
    pauseBg.lineStyle(1.5, 0x223554, 0.9);
    pauseBg.strokeRoundedRect(-btnW / 2, -19, btnW, 38, 10);
    pauseBtn.add(pauseBg);

    const pauseLabel = this.scene.add.text(0, 0, 'PAUSE / MENU', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '13px',
      fontStyle: '800',
      color: '#94a3b8',
      letterSpacing: 1.2
    }).setOrigin(0.5);
    pauseBtn.add(pauseLabel);

    const pauseZone = this.scene.add.zone(0, 0, btnW, 38);
    pauseZone.setInteractive({ useHandCursor: true });
    pauseZone.on('pointerdown', () => {
      SoundManager.getInstance()?.playButton();
      this.onPauseClickCallback?.();
    });
    pauseZone.on('pointerover', () => {
      pauseBtn.setScale(1.02);
      pauseBg.clear();
      pauseBg.fillStyle(0x162644, 1.0);
      pauseBg.fillRoundedRect(-btnW / 2, -19, btnW, 38, 10);
      pauseBg.lineStyle(1.5, 0x00d2ff, 0.9);
      pauseBg.strokeRoundedRect(-btnW / 2, -19, btnW, 38, 10);
      pauseLabel.setColor('#FFFFFF');
    });
    pauseZone.on('pointerout', () => {
      pauseBtn.setScale(1.0);
      pauseBg.clear();
      pauseBg.fillStyle(0x0f192c, 0.95);
      pauseBg.fillRoundedRect(-btnW / 2, -19, btnW, 38, 10);
      pauseBg.lineStyle(1.5, 0x223554, 0.9);
      pauseBg.strokeRoundedRect(-btnW / 2, -19, btnW, 38, 10);
      pauseLabel.setColor('#94a3b8');
    });
    pauseBtn.add(pauseZone);
    this.container.add(pauseBtn);
  }

  private createPortraitHUD(width: number, _height: number): void {
    // Top Bar Background (snugly envelopes title, turn banner, and player cards)
    const topBar = this.scene.add.graphics();
    topBar.fillStyle(0x070c18, 0.96);
    topBar.fillRect(0, 0, width, 146);
    topBar.lineStyle(1.5, 0x1a2744, 0.9);
    topBar.lineBetween(0, 146, width, 146);
    this.container.add(topBar);

    // Title & Subtitle
    const title = this.scene.add.text(18, 14, 'ORB CLASH', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '17px',
      fontStyle: '900',
      color: '#FFFFFF'
    });
    this.container.add(title);

    const subtitle = this.scene.add.text(18, 34, 'CHAIN REACTION', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '10px',
      fontStyle: 'bold',
      color: '#00d2ff',
      letterSpacing: 1.2
    });
    this.container.add(subtitle);

    // Move Badge Pill
    const movePill = this.scene.add.graphics();
    movePill.fillStyle(0x101a30, 0.85);
    movePill.fillRoundedRect(width / 2 - 36, 14, 72, 24, 12);
    movePill.lineStyle(1.2, 0x24395c, 0.9);
    movePill.strokeRoundedRect(width / 2 - 36, 14, 72, 24, 12);
    this.container.add(movePill);

    this.moveCountText = this.scene.add.text(width / 2, 26, 'MOVE 1', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#94a3b8',
      letterSpacing: 1
    }).setOrigin(0.5);
    this.container.add(this.moveCountText);

    // Pause Button
    const pauseBtnBg = this.scene.add.graphics();
    pauseBtnBg.fillStyle(0x0f192c, 0.95);
    pauseBtnBg.fillRoundedRect(width - 48, 14, 34, 30, 8);
    pauseBtnBg.lineStyle(1.2, 0x223554, 0.9);
    pauseBtnBg.strokeRoundedRect(width - 48, 14, 34, 30, 8);
    this.container.add(pauseBtnBg);

    // Crisp dual-bar pause graphic (Zero emojis!)
    const pauseBars = this.scene.add.graphics();
    pauseBars.fillStyle(0xffffff, 0.9);
    pauseBars.fillRoundedRect(width - 35, 21, 3, 16, 1.5);
    pauseBars.fillRoundedRect(width - 28, 21, 3, 16, 1.5);
    this.container.add(pauseBars);

    const pauseZone = this.scene.add.zone(width - 31, 29, 36, 32);
    pauseZone.setInteractive({ useHandCursor: true });
    pauseZone.on('pointerdown', () => {
      SoundManager.getInstance()?.playButton();
      this.onPauseClickCallback?.();
    });
    this.container.add(pauseZone);

    // Turn Banner Container
    this.turnBannerBg = this.scene.add.graphics();
    this.container.add(this.turnBannerBg);

    this.turnBannerText = this.scene.add.text(width / 2, 62, '', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '12px',
      fontStyle: '900',
      color: '#FFFFFF',
      letterSpacing: 1.0
    }).setOrigin(0.5);
    this.container.add(this.turnBannerText);
  }

  public update(
    players: Player[],
    activePlayer: Player,
    board: Board,
    moveNumber: number,
    width: number,
    _height?: number,
    _stats?: GameStats,
    _isAITurnInProgress?: boolean
  ): void {
    this.moveCountText.setText(`MOVE ${moveNumber}`);

    const colorDef = PLAYER_COLORS[activePlayer.colorName];
    const colorRgb = colorDef ? colorDef.rgb : 0x00d2ff;

    // Clean, accurate turn label (Zero emojis!)
    const turnLabel = activePlayer.isAI
      ? `${activePlayer.name}'s Turn (Thinking)`
      : `${activePlayer.name}'s Turn`;

    this.turnBannerBg.clear();

    if (this.isLandscape) {
      // Landscape: in sidebar
      const bannerW = this.sidebarWidth - 36;
      const bannerH = 38;
      const bannerX = 18;
      const bannerY = 70;

      this.turnBannerBg.fillStyle(colorRgb, 0.15);
      this.turnBannerBg.fillRoundedRect(bannerX, bannerY, bannerW, bannerH, 8);
      this.turnBannerBg.lineStyle(1.8, colorRgb, 0.95);
      this.turnBannerBg.strokeRoundedRect(bannerX, bannerY, bannerW, bannerH, 8);

      this.turnBannerText.setText(turnLabel);
      this.turnBannerText.setPosition(this.sidebarWidth / 2, bannerY + bannerH / 2);
      this.turnBannerText.setColor(colorDef ? colorDef.hex : '#FFFFFF');

      // Player cards stacked vertically starting below turn banner
      const cardsStartY = bannerY + bannerH + 14;
      this.playerIndicator.update(
        players,
        activePlayer.id,
        board,
        width,
        true,
        18,
        cardsStartY,
        bannerW
      );
    } else {
      // Portrait: horizontal top banner
      const bannerW = Math.min(320, width - 24);
      const bannerH = 28;
      const bannerX = (width - bannerW) / 2;
      const bannerY = 48;

      this.turnBannerBg.fillStyle(colorRgb, 0.15);
      this.turnBannerBg.fillRoundedRect(bannerX, bannerY, bannerW, bannerH, 8);
      this.turnBannerBg.lineStyle(1.5, colorRgb, 0.95);
      this.turnBannerBg.strokeRoundedRect(bannerX, bannerY, bannerW, bannerH, 8);

      this.turnBannerText.setText(turnLabel);
      this.turnBannerText.setPosition(width / 2, bannerY + bannerH / 2);
      this.turnBannerText.setColor(colorDef ? colorDef.hex : '#FFFFFF');

      // Player cards in horizontal row below turn banner (inside top bar: y=84..134)
      this.playerIndicator.update(players, activePlayer.id, board, width, false, 0, 84);
    }
  }

  public destroy(): void {
    this.container.destroy();
    this.playerIndicator.destroy();
  }
}
