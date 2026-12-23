import Phaser from 'phaser';
import { SoundManager } from '../audio/SoundManager';
import { SaveManager } from '../storage/SaveManager';

export class DialogManager {
  private scene: Phaser.Scene;
  private currentModal: Phaser.GameObjects.Container | null = null;
  private saveManager: SaveManager;

  constructor(scene: Phaser.Scene, saveManager: SaveManager) {
    this.scene = scene;
    this.saveManager = saveManager;
  }

  public isDialogOpen(): boolean {
    return this.currentModal !== null;
  }

  public closeCurrentDialog(): void {
    if (this.currentModal) {
      this.currentModal.destroy();
      this.currentModal = null;
    }
  }

  /**
   * High-Tech Pause Modal with 100% Guaranteed Input Priority & Clean Emoji-Free Typography
   */
  public showPauseDialog(
    onResume: () => void,
    onRestart: () => void,
    onMainMenu: () => void
  ): void {
    this.closeCurrentDialog();

    const { width, height } = this.scene.scale;
    const modal = this.scene.add.container(0, 0);
    modal.setDepth(2000);
    this.currentModal = modal;

    // Fullscreen dimmed backdrop - interactive to block clicks underneath
    const overlay = this.scene.add.graphics();
    overlay.fillStyle(0x000000, 0.82);
    overlay.fillRect(0, 0, width, height);
    modal.add(overlay);

    const blocker = this.scene.add.zone(width / 2, height / 2, width, height);
    blocker.setInteractive({ useHandCursor: false });
    modal.add(blocker);

    const dialogWidth = Math.min(380, width - 36);
    const dialogHeight = Math.min(330, height - 32);
    const dialogX = (width - dialogWidth) / 2;
    const dialogY = (height - dialogHeight) / 2;

    // Frosted glass chassis
    const bg = this.scene.add.graphics();
    bg.fillStyle(0x0c1426, 0.98);
    bg.fillRoundedRect(dialogX, dialogY, dialogWidth, dialogHeight, 18);
    bg.lineStyle(1.8, 0x00d2ff, 0.75);
    bg.strokeRoundedRect(dialogX, dialogY, dialogWidth, dialogHeight, 18);

    // Cyan top accent line
    bg.lineStyle(2.5, 0x00d2ff, 0.95);
    bg.lineBetween(width / 2 - 50, dialogY, width / 2 + 50, dialogY);
    modal.add(bg);

    // Title
    const title = this.scene.add.text(width / 2, dialogY + 34, 'GAME PAUSED', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '22px',
      fontStyle: '900',
      color: '#FFFFFF',
      letterSpacing: 2
    }).setOrigin(0.5);
    modal.add(title);

    const btnH = Math.min(48, Math.floor((dialogHeight - 110) / 3));
    const btnSpacing = btnH + 12;
    const firstBtnY = dialogY + 92;
    const btnW = dialogWidth - 44;

    // 1. RESUME MATCH
    this.createInteractiveButton(
      modal,
      width / 2,
      firstBtnY,
      btnW,
      btnH,
      'RESUME MATCH',
      0x00d2ff,
      0x001428,
      () => {
        this.closeCurrentDialog();
        onResume();
      },
      0xffffff
    );

    // 2. RESTART GAME
    this.createInteractiveButton(
      modal,
      width / 2,
      firstBtnY + btnSpacing,
      btnW,
      btnH,
      'RESTART GAME',
      0x14223d,
      0xffffff,
      () => {
        this.closeCurrentDialog();
        onRestart();
      },
      0x00d2ff
    );

    // 3. MAIN MENU (Active, high-contrast, perfectly responsive!)
    this.createInteractiveButton(
      modal,
      width / 2,
      firstBtnY + btnSpacing * 2,
      btnW,
      btnH,
      'MAIN MENU',
      0x18243c,
      0xffffff,
      () => {
        this.closeCurrentDialog();
        onMainMenu();
      },
      0x818cf8
    );
  }

  /**
   * Sleek, informative "HOW TO PLAY" guide without emojis or dead void space
   */
  public showHowToPlay(onClose: () => void): void {
    this.closeCurrentDialog();

    const { width, height } = this.scene.scale;
    const modal = this.scene.add.container(0, 0);
    modal.setDepth(2000);
    this.currentModal = modal;

    const overlay = this.scene.add.graphics();
    overlay.fillStyle(0x000000, 0.84);
    overlay.fillRect(0, 0, width, height);
    modal.add(overlay);

    const blocker = this.scene.add.zone(width / 2, height / 2, width, height);
    blocker.setInteractive({ useHandCursor: false });
    modal.add(blocker);

    const isCompact = height < 520;
    const dialogWidth = Math.min(480, width - 32);
    // Snug, natural dialog height - no giant empty void!
    const dialogHeight = isCompact ? 390 : 430;
    const dialogX = (width - dialogWidth) / 2;
    const dialogY = (height - dialogHeight) / 2;

    // Card background
    const bg = this.scene.add.graphics();
    bg.fillStyle(0x0c1426, 0.98);
    bg.fillRoundedRect(dialogX, dialogY, dialogWidth, dialogHeight, 18);
    bg.lineStyle(2, 0x00ff88, 0.7);
    bg.strokeRoundedRect(dialogX, dialogY, dialogWidth, dialogHeight, 18);

    // Top emerald line
    bg.lineStyle(2.5, 0x00ff88, 0.95);
    bg.lineBetween(width / 2 - 40, dialogY, width / 2 + 40, dialogY);
    modal.add(bg);

    // Title
    const title = this.scene.add.text(width / 2, dialogY + 28, 'HOW TO PLAY', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '20px',
      fontStyle: '900',
      color: '#FFFFFF',
      letterSpacing: 2
    }).setOrigin(0.5);
    modal.add(title);

    let curY = dialogY + 60;
    const leftPad = dialogX + 24;
    const contentW = dialogWidth - 48;

    // Rule 1: Place Orbs
    this.renderRuleStep(
      modal,
      leftPad,
      curY,
      '1. PLACE ORBS',
      'Tap any open cell or your own cell to place 1 orb.',
      contentW
    );
    curY += isCompact ? 48 : 54;

    // Rule 2: Critical Mass + Visual Chips
    this.renderRuleStep(
      modal,
      leftPad,
      curY,
      '2. CRITICAL MASS THRESHOLDS',
      'Cells burst when filled with critical mass:',
      contentW
    );
    curY += 34;

    // 3 Visual Capacity Chips Side-by-Side
    const chipGap = 8;
    const chipW = Math.floor((contentW - chipGap * 2) / 3);
    const chipH = 26;
    const chips = [
      { label: 'CORNERS: 2', color: 0x00d2ff },
      { label: 'EDGES: 3', color: 0xffd600 },
      { label: 'CENTER: 4', color: 0xff3366 }
    ];

    chips.forEach((c, idx) => {
      const chipX = leftPad + idx * (chipW + chipGap);
      const chipGfx = this.scene.add.graphics();
      chipGfx.fillStyle(0x131c30, 0.95);
      chipGfx.fillRoundedRect(chipX, curY, chipW, chipH, 6);
      chipGfx.lineStyle(1.2, c.color, 0.8);
      chipGfx.strokeRoundedRect(chipX, curY, chipW, chipH, 6);
      modal.add(chipGfx);

      const chipTxt = this.scene.add.text(chipX + chipW / 2, curY + chipH / 2, c.label, {
        fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
        fontSize: '11px',
        fontStyle: '800',
        color: '#FFFFFF',
        letterSpacing: 0.8
      }).setOrigin(0.5);
      modal.add(chipTxt);
    });

    curY += chipH + (isCompact ? 14 : 18);

    // Rule 3: Chain Reaction
    this.renderRuleStep(
      modal,
      leftPad,
      curY,
      '3. CHAIN REACTIONS',
      'Bursting orbs fly into orthogonal neighbours, capturing enemy orbs and triggering chain cascades!',
      contentW
    );
    curY += isCompact ? 52 : 58;

    // Rule 4: Win Condition
    this.renderRuleStep(
      modal,
      leftPad,
      curY,
      '4. WIN CONDITION',
      'Eliminate all opposing orbs from the board to achieve total victory!',
      contentW
    );

    // "GOT IT" Button snugly placed at bottom
    const btnH = isCompact ? 38 : 42;
    this.createInteractiveButton(
      modal,
      width / 2,
      dialogY + dialogHeight - (isCompact ? 26 : 30),
      Math.min(260, dialogWidth - 80),
      btnH,
      'GOT IT',
      0x00ff88,
      0x002211,
      () => {
        this.closeCurrentDialog();
        onClose();
      }
    );
  }

  private renderRuleStep(
    container: Phaser.GameObjects.Container,
    x: number,
    y: number,
    heading: string,
    desc: string,
    wrapWidth: number
  ): void {
    const headTxt = this.scene.add.text(x, y, heading, {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '12px',
      fontStyle: '800',
      color: '#00ff88',
      letterSpacing: 1.2
    });
    container.add(headTxt);

    const descTxt = this.scene.add.text(x, y + 16, desc, {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '11px',
      fontStyle: '600',
      color: '#b0c0db',
      wordWrap: { width: wrapWidth },
      lineSpacing: 2
    });
    container.add(descTxt);
  }

  public showBestResults(onClose: () => void): void {
    this.closeCurrentDialog();

    const { width, height } = this.scene.scale;
    const modal = this.scene.add.container(0, 0);
    modal.setDepth(2000);
    this.currentModal = modal;

    const overlay = this.scene.add.graphics();
    overlay.fillStyle(0x000000, 0.82);
    overlay.fillRect(0, 0, width, height);
    modal.add(overlay);

    const blocker = this.scene.add.zone(width / 2, height / 2, width, height);
    blocker.setInteractive({ useHandCursor: false });
    modal.add(blocker);

    const isCompact = height < 500;
    const dialogWidth = Math.min(420, width - 32);
    const dialogHeight = Math.min(410, height - 28);
    const dialogX = (width - dialogWidth) / 2;
    const dialogY = (height - dialogHeight) / 2;

    const bg = this.scene.add.graphics();
    bg.fillStyle(0x0c1426, 0.98);
    bg.fillRoundedRect(dialogX, dialogY, dialogWidth, dialogHeight, 18);
    bg.lineStyle(2, 0xffd600, 0.7);
    bg.strokeRoundedRect(dialogX, dialogY, dialogWidth, dialogHeight, 18);
    modal.add(bg);

    const title = this.scene.add.text(width / 2, dialogY + (isCompact ? 22 : 30), 'BEST RESULTS & STATS', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: isCompact ? '18px' : '22px',
      fontStyle: '900',
      color: '#FFFFFF',
      letterSpacing: 1.5
    }).setOrigin(0.5);
    modal.add(title);

    const data = this.saveManager.getData();
    const stats = [
      { label: 'GAMES PLAYED', value: `${data.statistics.gamesPlayed}` },
      { label: 'GAMES WON', value: `${data.statistics.gamesWon}` },
      { label: 'WIN RATE', value: `${data.statistics.winRate}%` },
      { label: 'MAX CHAIN CASCADE', value: `${data.bestScores.maxChain} waves` },
      { label: 'FASTEST VICTORY', value: data.bestScores.fastestWinSeconds < 9999 ? `${data.bestScores.fastestWinSeconds}s` : 'N/A' },
      { label: 'HIGH SCORE', value: `${data.bestScores.highestScore}` }
    ];

    let rowY = dialogY + (isCompact ? 52 : 68);
    const rowStep = isCompact ? 32 : 38;

    for (const item of stats) {
      const lbl = this.scene.add.text(dialogX + 24, rowY, item.label, {
        fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
        fontSize: isCompact ? '12px' : '13px',
        fontStyle: '700',
        color: '#8e9bb0'
      });
      const val = this.scene.add.text(dialogX + dialogWidth - 24, rowY, item.value, {
        fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
        fontSize: isCompact ? '13px' : '14px',
        fontStyle: '800',
        color: '#ffd600'
      }).setOrigin(1, 0);

      modal.add(lbl);
      modal.add(val);
      rowY += rowStep;
    }

    const btnH = isCompact ? 36 : 42;
    this.createInteractiveButton(
      modal,
      width / 2,
      dialogY + dialogHeight - (isCompact ? 26 : 32),
      dialogWidth - 80,
      btnH,
      'CLOSE',
      0xffd600,
      0x221a00,
      () => {
        this.closeCurrentDialog();
        onClose();
      }
    );
  }

  public showSettings(onClose: () => void): void {
    this.closeCurrentDialog();

    const { width, height } = this.scene.scale;
    const modal = this.scene.add.container(0, 0);
    modal.setDepth(2000);
    this.currentModal = modal;

    const overlay = this.scene.add.graphics();
    overlay.fillStyle(0x000000, 0.82);
    overlay.fillRect(0, 0, width, height);
    modal.add(overlay);

    const blocker = this.scene.add.zone(width / 2, height / 2, width, height);
    blocker.setInteractive({ useHandCursor: false });
    modal.add(blocker);

    const isCompact = height < 460;
    const dialogWidth = Math.min(380, width - 32);
    const dialogHeight = Math.min(320, height - 28);
    const dialogX = (width - dialogWidth) / 2;
    const dialogY = (height - dialogHeight) / 2;

    const bg = this.scene.add.graphics();
    bg.fillStyle(0x0c1426, 0.98);
    bg.fillRoundedRect(dialogX, dialogY, dialogWidth, dialogHeight, 18);
    bg.lineStyle(2, 0x00d2ff, 0.6);
    bg.strokeRoundedRect(dialogX, dialogY, dialogWidth, dialogHeight, 18);
    modal.add(bg);

    const title = this.scene.add.text(width / 2, dialogY + (isCompact ? 22 : 30), 'SETTINGS', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: isCompact ? '18px' : '22px',
      fontStyle: '900',
      color: '#FFFFFF',
      letterSpacing: 2
    }).setOrigin(0.5);
    modal.add(title);

    const settings = this.saveManager.getData().settings;

    // Audio Toggle
    const audioY = dialogY + (isCompact ? 68 : 88);
    const audioLabel = this.scene.add.text(dialogX + 28, audioY, 'SOUND EFFECTS', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '13px',
      fontStyle: '700',
      color: '#8e9bb0'
    });
    modal.add(audioLabel);

    const audioToggleBtn = this.createInteractiveButton(
      modal,
      dialogX + dialogWidth - 68,
      audioY + 8,
      80,
      32,
      settings.audioEnabled ? 'ON' : 'OFF',
      settings.audioEnabled ? 0x00ff88 : 0x444455,
      0x000000,
      () => {
        const next = !this.saveManager.getData().settings.audioEnabled;
        this.saveManager.updateSettings({ audioEnabled: next });
        this.showSettings(onClose);
      }
    );
    modal.add(audioToggleBtn);

    // Haptics Toggle
    const hapticY = audioY + (isCompact ? 50 : 64);
    const hapticLabel = this.scene.add.text(dialogX + 28, hapticY, 'HAPTIC FEEDBACK', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '13px',
      fontStyle: '700',
      color: '#8e9bb0'
    });
    modal.add(hapticLabel);

    const hapticToggleBtn = this.createInteractiveButton(
      modal,
      dialogX + dialogWidth - 68,
      hapticY + 8,
      80,
      32,
      settings.hapticFeedback ? 'ON' : 'OFF',
      settings.hapticFeedback ? 0x00ff88 : 0x444455,
      0x000000,
      () => {
        const next = !this.saveManager.getData().settings.hapticFeedback;
        this.saveManager.updateSettings({ hapticFeedback: next });
        this.showSettings(onClose);
      }
    );
    modal.add(hapticToggleBtn);

    const btnH = isCompact ? 36 : 42;
    this.createInteractiveButton(
      modal,
      width / 2,
      dialogY + dialogHeight - (isCompact ? 24 : 32),
      dialogWidth - 80,
      btnH,
      'SAVE & CLOSE',
      0x00d2ff,
      0x001a2b,
      () => {
        this.closeCurrentDialog();
        onClose();
      }
    );
  }

  /**
   * Universal Interactive Button with Tactile Press Feedback & Clean Typography
   */
  private createInteractiveButton(
    container: Phaser.GameObjects.Container,
    centerX: number,
    centerY: number,
    btnWidth: number,
    btnHeight: number,
    label: string,
    bgColor: number,
    textColor: number,
    onClick: () => void,
    borderColor?: number
  ): Phaser.GameObjects.Container {
    const btn = this.scene.add.container(centerX, centerY);

    const bg = this.scene.add.graphics();
    bg.fillStyle(bgColor, 0.96);
    bg.fillRoundedRect(-btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 10);
    if (borderColor) {
      bg.lineStyle(1.8, borderColor, 0.95);
      bg.strokeRoundedRect(-btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 10);
    }
    btn.add(bg);

    const txt = this.scene.add.text(0, 0, label, {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '14px',
      fontStyle: '800',
      color: `#${textColor.toString(16).padStart(6, '0')}`,
      letterSpacing: 1.2
    }).setOrigin(0.5);
    btn.add(txt);

    // Interactive Hit Zone
    const hit = this.scene.add.zone(0, 0, btnWidth, btnHeight);
    hit.setInteractive({ useHandCursor: true });

    let isTriggered = false;

    hit.on('pointerdown', () => {
      if (isTriggered) return;
      isTriggered = true;
      btn.setScale(0.96);
      SoundManager.getInstance()?.playButton();
      this.scene.time.delayedCall(70, () => {
        btn.setScale(1.0);
        isTriggered = false;
        onClick();
      });
    });

    hit.on('pointerover', () => {
      btn.setScale(1.025);
      if (borderColor) {
        bg.clear();
        bg.fillStyle(bgColor, 1.0);
        bg.fillRoundedRect(-btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 10);
        bg.lineStyle(2, 0xffffff, 0.9);
        bg.strokeRoundedRect(-btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 10);
      }
    });

    hit.on('pointerout', () => {
      btn.setScale(1.0);
      if (borderColor) {
        bg.clear();
        bg.fillStyle(bgColor, 0.96);
        bg.fillRoundedRect(-btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 10);
        bg.lineStyle(1.8, borderColor, 0.95);
        bg.strokeRoundedRect(-btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 10);
      }
    });

    btn.add(hit);
    container.add(btn);
    return btn;
  }
}
