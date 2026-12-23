import Phaser from 'phaser';
import { AIDifficulty, GameMode } from '../types/game';
import { PLAYER_COLORS } from '../config/playerConfig';
import { SoundManager } from '../audio/SoundManager';

export class SetupScene extends Phaser.Scene {
  public static readonly KEY = 'SetupScene';

  private selectedMode: GameMode = 'vs_ai';
  private selectedPlayerCount: number = 2;
  private selectedDifficulty: AIDifficulty = 'medium';

  constructor() {
    super(SetupScene.KEY);
  }

  public create(): void {
    const { width, height } = this.scale;
    const isLandscape = width > height * 1.05;

    // Background Void with Subtle Cyan Radial Glow
    const bg = this.add.graphics();
    bg.fillStyle(0x060913, 1.0);
    bg.fillRect(0, 0, width, height);

    const glow = this.add.graphics();
    glow.fillStyle(0x00d2ff, 0.035);
    glow.fillCircle(width / 2, height * 0.4, Math.max(width, height) * 0.45);

    // Subtle Cyber Grid
    const grid = this.add.graphics();
    grid.lineStyle(1, 0x141f36, 0.2);
    const gridSize = 48;
    for (let x = 0; x < width; x += gridSize) {
      grid.lineBetween(x, 0, x, height);
    }
    for (let y = 0; y < height; y += gridSize) {
      grid.lineBetween(0, y, width, y);
    }

    // Back Button (Modern Pill)
    const backBtn = this.add.container(48, 28);
    const backBg = this.add.graphics();
    backBg.fillStyle(0x0f172a, 0.85);
    backBg.fillRoundedRect(-32, -14, 76, 28, 14);
    backBg.lineStyle(1, 0x1e2f4e, 0.8);
    backBg.strokeRoundedRect(-32, -14, 76, 28, 14);
    backBtn.add(backBg);

    const backText = this.add.text(6, 0, 'BACK', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#8E9BB0'
    }).setOrigin(0.5);
    backBtn.add(backText);

    const backHit = this.add.zone(6, 0, 76, 28);
    backHit.setInteractive({ useHandCursor: true });
    backHit.on('pointerdown', () => {
      SoundManager.getInstance()?.playButton();
      this.scene.start('MenuScene');
    });
    backHit.on('pointerover', () => {
      backBtn.setScale(1.05);
      backText.setColor('#00d2ff');
    });
    backHit.on('pointerout', () => {
      backBtn.setScale(1.0);
      backText.setColor('#8E9BB0');
    });
    backBtn.add(backHit);

    // Screen Title
    this.add.text(width / 2, 38, 'TACTICAL SETUP', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: Math.min(26, Math.floor(width * 0.05)) + 'px',
      fontStyle: '900',
      color: '#FFFFFF',
      letterSpacing: 2
    }).setOrigin(0.5);

    if (isLandscape) {
      this.renderLandscapeForm(width, height);
    } else {
      this.renderPortraitForm(width, height);
    }

    this.scale.on('resize', () => {
      this.scene.restart();
    });
  }

  private renderLandscapeForm(width: number, height: number): void {
    const colWidth = Math.min(420, Math.floor((width - 80) / 2));
    const leftX = width / 2 - colWidth / 2 - 16;
    const rightX = width / 2 + colWidth / 2 + 16;
    const cardY = 76;
    const cardHeight = height - 105;

    // LEFT CARD: Match Options (Glassmorphic)
    const leftCardBg = this.add.graphics();
    leftCardBg.fillStyle(0x0d1324, 0.92);
    leftCardBg.fillRoundedRect(leftX - colWidth / 2, cardY, colWidth, cardHeight, 18);
    leftCardBg.lineStyle(1.5, 0x1f2e4e, 0.9);
    leftCardBg.strokeRoundedRect(leftX - colWidth / 2, cardY, colWidth, cardHeight, 18);

    // Section 1: Mode
    this.add.text(leftX, cardY + 28, 'SELECT GAME MODE', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '13px',
      fontStyle: '800',
      color: '#94A3B8',
      letterSpacing: 2
    }).setOrigin(0.5);

    const modeBtnW = Math.floor((colWidth - 48) / 2);
    this.createTabButton(
      leftX - modeBtnW / 2 - 6,
      cardY + 68,
      modeBtnW,
      44,
      'VS COMPUTER',
      this.selectedMode === 'vs_ai',
      () => {
        this.selectedMode = 'vs_ai';
        this.scene.restart();
      }
    );

    this.createTabButton(
      leftX + modeBtnW / 2 + 6,
      cardY + 68,
      modeBtnW,
      44,
      'PASS & PLAY',
      this.selectedMode === 'local_multiplayer',
      () => {
        this.selectedMode = 'local_multiplayer';
        this.scene.restart();
      }
    );

    // Section 2: Players
    this.add.text(leftX, cardY + 128, 'NUMBER OF PLAYERS', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '13px',
      fontStyle: '800',
      color: '#94A3B8',
      letterSpacing: 2
    }).setOrigin(0.5);

    const countBtnW = Math.floor((colWidth - 54) / 3);
    [2, 3, 4].forEach((c, i) => {
      const btnX = leftX + (i - 1) * (countBtnW + 8);
      this.createTabButton(btnX, cardY + 168, countBtnW, 40, `${c} PLAYERS`, this.selectedPlayerCount === c, () => {
        this.selectedPlayerCount = c;
        this.scene.restart();
      });
    });

    // Section 3: AI Difficulty
    if (this.selectedMode === 'vs_ai') {
      this.add.text(leftX, cardY + 230, 'AI DIFFICULTY', {
        fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
        fontSize: '13px',
        fontStyle: '800',
        color: '#94A3B8',
        letterSpacing: 2
      }).setOrigin(0.5);

      const diffs: AIDifficulty[] = ['easy', 'medium', 'hard'];
      diffs.forEach((d, i) => {
        const btnX = leftX + (i - 1) * (countBtnW + 8);
        this.createTabButton(btnX, cardY + 270, countBtnW, 40, d.toUpperCase(), this.selectedDifficulty === d, () => {
          this.selectedDifficulty = d;
          this.scene.restart();
        });
      });
    }

    // RIGHT CARD: Preview & Start
    const rightCardBg = this.add.graphics();
    rightCardBg.fillStyle(0x0d1324, 0.92);
    rightCardBg.fillRoundedRect(rightX - colWidth / 2, cardY, colWidth, cardHeight, 18);
    rightCardBg.lineStyle(1.5, 0x1f2e4e, 0.9);
    rightCardBg.strokeRoundedRect(rightX - colWidth / 2, cardY, colWidth, cardHeight, 18);

    this.add.text(rightX, cardY + 28, 'ROSTER & ORB COLORS', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '13px',
      fontStyle: '800',
      color: '#94A3B8',
      letterSpacing: 2
    }).setOrigin(0.5);

    // Color circles
    const colorKeys: (keyof typeof PLAYER_COLORS)[] = ['red', 'blue', 'green', 'yellow'];
    const previewDotSpacing = 52;
    const startDotX = -((this.selectedPlayerCount - 1) * previewDotSpacing) / 2;

    const rosterContainer = this.add.container(rightX, cardY + 80);
    for (let p = 0; p < this.selectedPlayerCount; p++) {
      const colorDef = PLAYER_COLORS[colorKeys[p]];

      // Outer glow circle
      const dotGlow = this.add.graphics();
      dotGlow.fillStyle(colorDef.rgb, 0.35);
      dotGlow.fillCircle(startDotX + p * previewDotSpacing, 0, 18);
      rosterContainer.add(dotGlow);

      const dot = this.add.graphics();
      dot.fillStyle(colorDef.rgb, 1.0);
      dot.fillCircle(startDotX + p * previewDotSpacing, 0, 13);
      dot.fillStyle(0xffffff, 0.85);
      dot.fillCircle(startDotX + p * previewDotSpacing - 3, -3, 3.5);
      rosterContainer.add(dot);

      const label = this.add.text(startDotX + p * previewDotSpacing, 26, `P${p + 1}`, {
        fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
        fontSize: '12px',
        fontStyle: 'bold',
        color: colorDef.hex
      }).setOrigin(0.5);
      rosterContainer.add(label);
    }

    // Quick Rules Box
    const rulesBoxY = cardY + 148;
    const rulesBox = this.add.graphics();
    rulesBox.fillStyle(0x11172a, 0.95);
    rulesBox.fillRoundedRect(rightX - (colWidth - 48) / 2, rulesBoxY, colWidth - 48, 80, 12);
    rulesBox.lineStyle(1, 0x223254, 0.8);
    rulesBox.strokeRoundedRect(rightX - (colWidth - 48) / 2, rulesBoxY, colWidth - 48, 80, 12);

    this.add.text(rightX, rulesBoxY + 18, 'CRITICAL MASS THRESHOLDS', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '12px',
      fontStyle: '800',
      color: '#00d2ff',
      letterSpacing: 1.5
    }).setOrigin(0.5);

    this.add.text(rightX, rulesBoxY + 46, 'Corners: 2 orbs  |  Edges: 3 orbs  |  Centre: 4 orbs', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '13px',
      fontStyle: '600',
      color: '#CBD5E1'
    }).setOrigin(0.5);

    // START MATCH BUTTON (Glowing Emerald)
    this.createStartButton(rightX, cardY + cardHeight - 44, colWidth - 48, 52, 'START MATCH', () => {
      this.scene.start('GameScene', {
        mode: this.selectedMode,
        playerCount: this.selectedPlayerCount,
        difficulty: this.selectedDifficulty
      });
    });
  }

  private renderPortraitForm(width: number, height: number): void {
    // SECTION 1: GAME MODE
    this.add.text(width / 2, 85, 'SELECT GAME MODE', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '13px',
      fontStyle: '800',
      color: '#94A3B8',
      letterSpacing: 2
    }).setOrigin(0.5);

    const modeBtnWidth = Math.min(150, (width - 48) / 2);
    this.createTabButton(
      width / 2 - modeBtnWidth / 2 - 8,
      120,
      modeBtnWidth,
      44,
      'VS COMPUTER',
      this.selectedMode === 'vs_ai',
      () => {
        this.selectedMode = 'vs_ai';
        this.scene.restart();
      }
    );

    this.createTabButton(
      width / 2 + modeBtnWidth / 2 + 8,
      120,
      modeBtnWidth,
      44,
      'PASS & PLAY',
      this.selectedMode === 'local_multiplayer',
      () => {
        this.selectedMode = 'local_multiplayer';
        this.scene.restart();
      }
    );

    // SECTION 2: PLAYER COUNT
    this.add.text(width / 2, 178, 'NUMBER OF PLAYERS', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '13px',
      fontStyle: '800',
      color: '#94A3B8',
      letterSpacing: 2
    }).setOrigin(0.5);

    const counts = [2, 3, 4];
    const countBtnWidth = Math.min(96, (width - 64) / 3);
    counts.forEach((c, i) => {
      const x = width / 2 + (i - 1) * (countBtnWidth + 10);
      this.createTabButton(x, 214, countBtnWidth, 42, `${c} PLAYERS`, this.selectedPlayerCount === c, () => {
        this.selectedPlayerCount = c;
        this.scene.restart();
      });
    });

    // SECTION 3: AI DIFFICULTY (if vs AI)
    let nextSectionY = 270;
    if (this.selectedMode === 'vs_ai') {
      this.add.text(width / 2, nextSectionY, 'AI DIFFICULTY', {
        fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
        fontSize: '13px',
        fontStyle: '800',
        color: '#94A3B8',
        letterSpacing: 2
      }).setOrigin(0.5);

      const diffs: AIDifficulty[] = ['easy', 'medium', 'hard'];
      const diffBtnWidth = Math.min(96, (width - 64) / 3);
      diffs.forEach((d, i) => {
        const btnX = width / 2 + (i - 1) * (diffBtnWidth + 10);
        this.createTabButton(btnX, nextSectionY + 36, diffBtnWidth, 42, d.toUpperCase(), this.selectedDifficulty === d, () => {
          this.selectedDifficulty = d;
          this.scene.restart();
        });
      });

      nextSectionY += 92;
    }

    // SECTION 4: COLOR PREVIEW
    this.add.text(width / 2, nextSectionY + 10, 'ROSTER & COLORS', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '13px',
      fontStyle: '800',
      color: '#94A3B8',
      letterSpacing: 2
    }).setOrigin(0.5);

    const rosterContainer = this.add.container(width / 2, nextSectionY + 44);
    const colorKeys: (keyof typeof PLAYER_COLORS)[] = ['red', 'blue', 'green', 'yellow'];
    const previewDotSpacing = 38;
    const startDotX = -((this.selectedPlayerCount - 1) * previewDotSpacing) / 2;

    for (let p = 0; p < this.selectedPlayerCount; p++) {
      const colorDef = PLAYER_COLORS[colorKeys[p]];
      const dot = this.add.graphics();
      dot.fillStyle(colorDef.rgb, 1.0);
      dot.fillCircle(startDotX + p * previewDotSpacing, 0, 11);
      dot.fillStyle(0xffffff, 0.85);
      dot.fillCircle(startDotX + p * previewDotSpacing - 2.5, -2.5, 2.5);
      rosterContainer.add(dot);
    }

    // START GAME BUTTON
    const startBtnWidth = Math.min(320, width - 48);
    const startBtnY = Math.min(height - 54, nextSectionY + 128);
    this.createStartButton(width / 2, startBtnY, startBtnWidth, 52, 'START MATCH', () => {
      this.scene.start('GameScene', {
        mode: this.selectedMode,
        playerCount: this.selectedPlayerCount,
        difficulty: this.selectedDifficulty
      });
    });
  }

  private createTabButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    isSelected: boolean,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);

    const bg = this.add.graphics();
    if (isSelected) {
      // Glowing neon cyan tab
      bg.fillStyle(0x00d2ff, 1.0);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      bg.lineStyle(2, 0xffffff, 0.9);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
    } else {
      bg.fillStyle(0x11172a, 0.92);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      bg.lineStyle(1.5, 0x223254, 0.8);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
    }
    container.add(bg);

    const text = this.add.text(0, 0, label, {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '13px',
      fontStyle: '800',
      color: isSelected ? '#001428' : '#CBD5E1'
    }).setOrigin(0.5);
    container.add(text);

    const zone = this.add.zone(0, 0, w, h);
    zone.setInteractive({ useHandCursor: true });
    zone.on('pointerdown', () => {
      zone.disableInteractive();
      SoundManager.getInstance()?.playButton();
      this.time.delayedCall(50, () => {
        onClick();
      });
    });
    zone.on('pointerover', () => {
      if (!isSelected) {
        container.setScale(1.03);
        text.setColor('#FFFFFF');
      }
    });
    zone.on('pointerout', () => {
      container.setScale(1.0);
      if (!isSelected) {
        text.setColor('#8E9BB0');
      }
    });
    container.add(zone);

    return container;
  }

  private createStartButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);

    // Glowing Emerald Aura
    const outerGlow = this.add.graphics();
    outerGlow.fillStyle(0x00ff88, 0.25);
    outerGlow.fillRoundedRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 18);
    container.add(outerGlow);

    this.tweens.add({
      targets: outerGlow,
      alpha: 0.1,
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    const bg = this.add.graphics();
    bg.fillStyle(0x00ff88, 1.0);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    bg.lineStyle(1.5, 0xffffff, 0.8);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
    container.add(bg);

    const text = this.add.text(0, 0, label, {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '15px',
      fontStyle: '900',
      color: '#002611',
      letterSpacing: 2
    }).setOrigin(0.5);
    container.add(text);

    const zone = this.add.zone(0, 0, w, h);
    zone.setInteractive({ useHandCursor: true });
    zone.on('pointerdown', () => {
      zone.disableInteractive();
      SoundManager.getInstance()?.playButton();
      this.time.delayedCall(50, () => {
        onClick();
      });
    });
    zone.on('pointerover', () => {
      container.setScale(1.03);
      outerGlow.setAlpha(0.45);
    });
    zone.on('pointerout', () => {
      container.setScale(1.0);
      outerGlow.setAlpha(0.25);
    });
    container.add(zone);

    return container;
  }
}
