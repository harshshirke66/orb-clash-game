import Phaser from 'phaser';
import { SaveManager } from '../storage/SaveManager';
import { DialogManager } from '../ui/DialogManager';
import { SoundManager } from '../audio/SoundManager';
import { PLAYER_COLORS } from '../config/playerConfig';

export class MenuScene extends Phaser.Scene {
  public static readonly KEY = 'MenuScene';
  private dialogManager!: DialogManager;

  constructor() {
    super(MenuScene.KEY);
  }

  public create(): void {
    const { width, height } = this.scale;
    const saveManager = this.registry.get('saveManager') as SaveManager;
    this.dialogManager = new DialogManager(this, saveManager);

    const isLandscape = width > height * 1.05;

    // 1. Living Cyber Void Background (Glows, Grid & Crosshairs)
    this.drawFuturisticBackground(width, height);

    // 2. Large Floating Ambient Space Orbs (Responsive placement for landscape vs mobile)
    this.createAmbientSpaceOrbs(width, height, isLandscape);

    // 3. Ambient Floating Cyber Dust
    this.createAmbientDust(width, height);

    // 4. Interactive Background Ripple Touch
    this.createInteractiveBackground(width, height);

    // 5. Top Utility Bar (Sound toggle)
    this.createTopUtilityHeader(width);

    // 6. Main Dynamic Layout (Landscape vs Portrait)
    if (isLandscape) {
      this.createLandscapeLayout(width, height);
    } else {
      this.createPortraitLayout(width, height);
    }

    // 9. Dynamic Window Resize
    this.scale.on('resize', () => {
      this.scene.restart();
    });
  }

  /**
   * Deep space cyber void with multi-layer radial blooms and tactical grid
   */
  private drawFuturisticBackground(width: number, height: number): void {
    const bg = this.add.graphics();
    // Deep cosmic abyss
    bg.fillStyle(0x050814, 1.0);
    bg.fillRect(0, 0, width, height);

    // Center-top cyan plasma bloom
    const primaryGlow = this.add.graphics();
    primaryGlow.fillStyle(0x00d2ff, 0.05);
    primaryGlow.fillCircle(width / 2, height * 0.35, Math.max(width, height) * 0.45);

    // Bottom-left deep violet nebula bloom
    const violetGlow = this.add.graphics();
    violetGlow.fillStyle(0x7c3aed, 0.04);
    violetGlow.fillCircle(width * 0.15, height * 0.75, Math.min(width, height) * 0.42);

    // Bottom-right emerald energy bloom
    const emeraldGlow = this.add.graphics();
    emeraldGlow.fillStyle(0x059669, 0.035);
    emeraldGlow.fillCircle(width * 0.85, height * 0.8, Math.min(width, height) * 0.38);

    // Cyber subtle grid lines
    const grid = this.add.graphics();
    grid.lineStyle(1, 0x142038, 0.22);
    const gridSize = 54;
    for (let x = 0; x < width; x += gridSize) {
      grid.lineBetween(x, 0, x, height);
    }
    for (let y = 0; y < height; y += gridSize) {
      grid.lineBetween(0, y, width, y);
    }

    // Tactical micro crosshairs at select intersections
    const crosshairs = this.add.graphics();
    crosshairs.lineStyle(1, 0x00d2ff, 0.18);
    const step = gridSize * 2;
    for (let x = gridSize; x < width; x += step) {
      for (let y = gridSize; y < height; y += step) {
        crosshairs.lineBetween(x - 3, y, x + 3, y);
        crosshairs.lineBetween(x, y - 3, x, y + 3);
      }
    }
  }

  /**
   * Floating elemental orbs:
   * - On Desktop Landscape: Expansive space orbs across the wide periphery.
   * - On Mobile Portrait: Subtle perimeter framing strictly in the distant corners so the central kinetic core & buttons stay 100% clean and uncluttered.
   */
  private createAmbientSpaceOrbs(width: number, height: number, isLandscape: boolean): void {
    const orbsData = isLandscape
      ? [
          { xRatio: 0.12, yRatio: 0.62, radius: 28, color: PLAYER_COLORS.red.rgb, duration: 6000 },
          { xRatio: 0.86, yRatio: 0.28, radius: 34, color: PLAYER_COLORS.blue.rgb, duration: 7200 },
          { xRatio: 0.82, yRatio: 0.74, radius: 26, color: PLAYER_COLORS.green.rgb, duration: 8000 },
          { xRatio: 0.16, yRatio: 0.25, radius: 30, color: PLAYER_COLORS.yellow.rgb, duration: 6800 },
          { xRatio: 0.50, yRatio: 0.88, radius: 22, color: 0x818cf8, duration: 7500 }
        ]
      : [
          // Mobile Portrait: Subtle corner framing that never overlaps or clutters the center reactor
          { xRatio: 0.08, yRatio: 0.09, radius: 18, color: PLAYER_COLORS.yellow.rgb, duration: 7000 },
          { xRatio: 0.92, yRatio: 0.11, radius: 20, color: PLAYER_COLORS.blue.rgb, duration: 7500 },
          { xRatio: 0.08, yRatio: 0.88, radius: 18, color: PLAYER_COLORS.red.rgb, duration: 6500 },
          { xRatio: 0.92, yRatio: 0.86, radius: 20, color: PLAYER_COLORS.green.rgb, duration: 8000 }
        ];

    orbsData.forEach((data) => {
      const container = this.add.container(width * data.xRatio, height * data.yRatio);

      const gfx = this.add.graphics();
      // Outer soft aura
      gfx.fillStyle(data.color, 0.07);
      gfx.fillCircle(0, 0, data.radius * 2.2);
      // Secondary bloom
      gfx.fillStyle(data.color, 0.16);
      gfx.fillCircle(0, 0, data.radius * 1.3);
      // Solid core
      gfx.fillStyle(data.color, 0.42);
      gfx.fillCircle(0, 0, data.radius * 0.7);
      // Specular highlight
      gfx.fillStyle(0xffffff, 0.35);
      gfx.fillCircle(-data.radius * 0.25, -data.radius * 0.25, data.radius * 0.25);

      container.add(gfx);

      // Smooth floating sine tweens
      this.tweens.add({
        targets: container,
        y: container.y + (isLandscape ? 24 : 14),
        x: container.x + (isLandscape ? 12 : 8),
        duration: data.duration,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });

      this.tweens.add({
        targets: gfx,
        scaleX: 1.12,
        scaleY: 1.12,
        alpha: 0.8,
        duration: data.duration * 0.7,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    });
  }

  /**
   * Ambient drifting dust particles
   */
  private createAmbientDust(width: number, height: number): void {
    const colors = [0x00d2ff, 0xff3366, 0x00ff88, 0xffd600, 0xffffff];

    for (let i = 0; i < 24; i++) {
      const p = this.add.graphics();
      const color = colors[i % colors.length];
      const radius = 1.2 + Math.random() * 2.2;
      p.fillStyle(color, 0.2 + Math.random() * 0.4);
      p.fillCircle(0, 0, radius);

      const startX = Math.random() * width;
      const startY = Math.random() * height;
      p.setPosition(startX, startY);

      this.tweens.add({
        targets: p,
        y: startY - (70 + Math.random() * 120),
        x: startX + (Math.random() - 0.5) * 50,
        alpha: 0.1,
        duration: 3800 + Math.random() * 4200,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }
  }

  /**
   * Interactive background tap: emits expanding shockwave ripple & sparks
   */
  private createInteractiveBackground(width: number, height: number): void {
    const bgZone = this.add.zone(width / 2, height / 2, width, height);
    bgZone.setInteractive({ useHandCursor: false });
    bgZone.setDepth(0);

    const sparkColors = [0x00d2ff, 0xff3366, 0x00ff88, 0xffd600];

    bgZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      // Expanding ripple ring
      const ripple = this.add.graphics();
      const color = sparkColors[Math.floor(Math.random() * sparkColors.length)];
      ripple.lineStyle(2, color, 0.7);
      ripple.strokeCircle(pointer.x, pointer.y, 8);
      ripple.setDepth(1);

      this.tweens.add({
        targets: ripple,
        scaleX: 5.0,
        scaleY: 5.0,
        alpha: 0,
        duration: 450,
        ease: 'Quad.easeOut',
        onComplete: () => ripple.destroy()
      });
    });
  }

  /**
   * Top utility header with quick sound toggle (Spacious & easily tappable)
   */
  private createTopUtilityHeader(width: number): void {
    const headerY = 28;
    const btnW = 108;
    const btnH = 36;
    const radius = 18;

    // Right Audio Quick Toggle Pill
    const saveManager = this.registry.get('saveManager') as SaveManager;
    let isAudioOn = saveManager.getData().settings.audioEnabled;

    const audioBtn = this.add.container(width - btnW / 2 - 18, headerY);
    const audioBg = this.add.graphics();

    const drawPill = (active: boolean, hovered: boolean = false) => {
      audioBg.clear();
      audioBg.fillStyle(hovered ? 0x142038 : 0x0c152a, 0.95);
      audioBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, radius);
      audioBg.lineStyle(1.8, active ? 0x00d2ff : (hovered ? 0x334b73 : 0x1f2e4e), 0.9);
      audioBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, radius);
    };

    drawPill(isAudioOn);
    audioBtn.add(audioBg);

    const audioLabel = this.add.text(0, 0, isAudioOn ? 'AUDIO: ON' : 'AUDIO: OFF', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '12px',
      fontStyle: '800',
      color: isAudioOn ? '#00d2ff' : '#64748b',
      letterSpacing: 1.0
    }).setOrigin(0.5);
    audioBtn.add(audioLabel);

    const audioHit = this.add.zone(0, 0, btnW, btnH);
    audioHit.setInteractive({ useHandCursor: true });

    audioHit.on('pointerdown', () => {
      SoundManager.getInstance()?.playButton();
      isAudioOn = !saveManager.getData().settings.audioEnabled;
      saveManager.updateSettings({ audioEnabled: isAudioOn });
      audioLabel.setText(isAudioOn ? 'AUDIO: ON' : 'AUDIO: OFF');
      audioLabel.setColor(isAudioOn ? '#00d2ff' : '#64748b');
      drawPill(isAudioOn, true);

      // Micro bounce feedback
      this.tweens.add({
        targets: audioBtn,
        scaleX: 0.94,
        scaleY: 0.94,
        duration: 70,
        yoyo: true,
        ease: 'Quad.easeInOut'
      });
    });

    audioHit.on('pointerover', () => {
      audioBtn.setScale(1.04);
      drawPill(isAudioOn, true);
    });

    audioHit.on('pointerout', () => {
      audioBtn.setScale(1.0);
      drawPill(isAudioOn, false);
    });

    audioBtn.add(audioHit);
  }

  /**
   * Quantum Kinetic Core - Multi-ring animated hologram
   */
  private createQuantumReactor(x: number, y: number, scale: number = 1.0): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    container.setScale(scale);

    // 1. Outer Reticle Ring with tick marks
    const reticleRing = this.add.graphics();
    reticleRing.lineStyle(1.5, 0x00d2ff, 0.4);
    reticleRing.strokeCircle(0, 0, 58);

    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const isMajor = i % 4 === 0;
      const inner = isMajor ? 50 : 54;
      const outer = 62;
      reticleRing.lineStyle(isMajor ? 2 : 1, 0x00d2ff, isMajor ? 0.7 : 0.35);
      reticleRing.lineBetween(
        Math.cos(angle) * inner,
        Math.sin(angle) * inner,
        Math.cos(angle) * outer,
        Math.sin(angle) * outer
      );
    }
    container.add(reticleRing);

    this.tweens.add({
      targets: reticleRing,
      angle: 360,
      duration: 18000,
      repeat: -1,
      ease: 'Linear'
    });

    // 2. Middle Counter-Rotating Ring
    const innerRing = this.add.graphics();
    innerRing.lineStyle(1.2, 0xff3366, 0.35);
    innerRing.strokeCircle(0, 0, 44);
    container.add(innerRing);

    this.tweens.add({
      targets: innerRing,
      angle: -360,
      duration: 13000,
      repeat: -1,
      ease: 'Linear'
    });

    // 3. Central Luminous Core
    const coreGlow = this.add.graphics();
    coreGlow.fillStyle(0x00d2ff, 0.22);
    coreGlow.fillCircle(0, 0, 26);
    coreGlow.fillStyle(0x00d2ff, 0.65);
    coreGlow.fillCircle(0, 0, 16);
    coreGlow.fillStyle(0xffffff, 0.95);
    coreGlow.fillCircle(0, 0, 10);
    container.add(coreGlow);

    this.tweens.add({
      targets: coreGlow,
      scaleX: 1.18,
      scaleY: 1.18,
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // 4. 4 Orbiting Elemental Player Orbs
    const orbColors = [
      PLAYER_COLORS.red.rgb,
      PLAYER_COLORS.blue.rgb,
      PLAYER_COLORS.green.rgb,
      PLAYER_COLORS.yellow.rgb
    ];
    const orbOrbitDistance = 44;

    const orbitGroup = this.add.container(0, 0);
    orbColors.forEach((color, i) => {
      const angle = (i / 4) * Math.PI * 2;
      const orbX = Math.cos(angle) * orbOrbitDistance;
      const orbY = Math.sin(angle) * orbOrbitDistance;

      const orbGfx = this.add.graphics();
      // Outer aura
      orbGfx.fillStyle(color, 0.35);
      orbGfx.fillCircle(orbX, orbY, 13);
      // Saturated core
      orbGfx.fillStyle(color, 1.0);
      orbGfx.fillCircle(orbX, orbY, 8.5);
      // Specular highlight
      orbGfx.fillStyle(0xffffff, 0.9);
      orbGfx.fillCircle(orbX - 2.5, orbY - 2.5, 2.8);

      orbitGroup.add(orbGfx);
    });
    container.add(orbitGroup);

    this.tweens.add({
      targets: orbitGroup,
      angle: 360,
      duration: 7000,
      repeat: -1,
      ease: 'Linear'
    });

    // 5. Interactive Reactor Tap Shockwave
    const reactorZone = this.add.zone(0, 0, 130, 130);
    reactorZone.setInteractive({ useHandCursor: true });
    reactorZone.on('pointerdown', () => {
      SoundManager.getInstance()?.playOrbPlace(1);
      const pulse = this.add.graphics();
      pulse.lineStyle(3, 0x00d2ff, 0.9);
      pulse.strokeCircle(0, 0, 18);
      container.add(pulse);

      this.tweens.add({
        targets: pulse,
        scaleX: 4.8,
        scaleY: 4.8,
        alpha: 0,
        duration: 380,
        ease: 'Quad.easeOut',
        onComplete: () => pulse.destroy()
      });
    });
    container.add(reactorZone);

    return container;
  }

  /**
   * Breathtaking Fullscreen Landscape Layout (Desktops, Laptops, Landscape Tablets)
   */
  private createLandscapeLayout(width: number, height: number): void {
    const centerX = width / 2;
    const centerY = height / 2;

    const vScale = Math.min(1.0, Math.max(0.75, (height - 80) / 600));

    const reactorY = centerY - 180 * vScale;
    const titleY = centerY - 65 * vScale;
    const badgeY = centerY - 5 * vScale;
    const taglineY = centerY + 34 * vScale;
    const playBtnY = centerY + 108 * vScale;
    const secRowY = centerY + 198 * vScale;

    // 1. Quantum Kinetic Core
    this.createQuantumReactor(centerX, reactorY, 1.05 * vScale);

    // 2. Majestic Title (Dual-layer typography with cyan backlight)
    const titleFontSize = Math.min(64, Math.floor(width * 0.055)) + 'px';

    const titleShadow = this.add.text(centerX, titleY + 3, 'ORB CLASH', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: titleFontSize,
      fontStyle: '900',
      color: '#00d2ff'
    }).setOrigin(0.5).setAlpha(0.35);

    const title = this.add.text(centerX, titleY, 'ORB CLASH', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: titleFontSize,
      fontStyle: '900',
      color: '#FFFFFF'
    }).setOrigin(0.5);

    this.tweens.add({
      targets: [title, titleShadow],
      scaleX: 1.025,
      scaleY: 1.025,
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // 3. Subtitle Badge with Flanking Energy Lines
    const railGfx = this.add.graphics();
    railGfx.lineStyle(1.5, 0x00d2ff, 0.4);
    // Left laser rail
    railGfx.lineBetween(centerX - 230, badgeY, centerX - 120, badgeY);
    railGfx.fillStyle(0x00d2ff, 0.8);
    railGfx.fillCircle(centerX - 120, badgeY, 3);
    // Right laser rail
    railGfx.lineBetween(centerX + 120, badgeY, centerX + 230, badgeY);
    railGfx.fillCircle(centerX + 120, badgeY, 3);

    // Badge Pill
    const pill = this.add.graphics();
    pill.fillStyle(0x0c152a, 0.95);
    pill.fillRoundedRect(centerX - 105, badgeY - 13, 210, 26, 13);
    pill.lineStyle(1.5, 0x00d2ff, 0.75);
    pill.strokeRoundedRect(centerX - 105, badgeY - 13, 210, 26, 13);

    this.add.text(centerX, badgeY, 'CHAIN REACTION TACTICS', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '11px',
      fontStyle: '800',
      color: '#00d2ff',
      letterSpacing: 1.8
    }).setOrigin(0.5);

    // 4. Tactical Directive Tagline
    this.add.text(centerX, taglineY, 'PLACE  |  EXPLODE  |  CAPTURE  |  DOMINATE', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '12px',
      fontStyle: '800',
      color: '#8e9bb0',
      letterSpacing: 2.2
    }).setOrigin(0.5);

    // 5. Hero Button: PLAY MATCH
    const heroBtnW = Math.min(480, Math.floor(width * 0.42));
    const heroBtnH = Math.round(58 * vScale);
    this.createNeonPrimaryButton(centerX, playBtnY, heroBtnW, heroBtnH, 'PLAY MATCH', () => {
      this.scene.start('SetupScene');
    });

    // 6. Secondary Command Deck (Spacious 3-Button Row with Generous Margins)
    const gap = 20;
    const secBtnW = Math.floor((heroBtnW - gap * 2) / 3);
    const secBtnH = Math.round(48 * vScale);

    const btn1X = centerX - heroBtnW / 2 + secBtnW / 2;
    const btn2X = centerX;
    const btn3X = centerX + heroBtnW / 2 - secBtnW / 2;

    this.createModernCardButton(btn1X, secRowY, secBtnW, secBtnH, 'HOW TO PLAY', 0x00ff88, () => {
      this.dialogManager.showHowToPlay(() => {});
    });

    this.createModernCardButton(btn2X, secRowY, secBtnW, secBtnH, 'BEST SCORES', 0xffd600, () => {
      this.dialogManager.showBestResults(() => {});
    });

    this.createModernCardButton(btn3X, secRowY, secBtnW, secBtnH, 'SETTINGS', 0x818cf8, () => {
      this.dialogManager.showSettings(() => {});
    });
  }

  /**
   * Refined, Symmetrical Mobile Portrait Layout (Smartphones & Portrait Tablets)
   * Perfectly proportioned:
   * - Crisp central kinetic reactor with zero background clutter
   * - Prominent Hero Play button
   * - Dual-tier secondary deck (Twin feature cards + Settings bar)
   */
  private createPortraitLayout(width: number, height: number): void {
    const centerX = width / 2;

    // Responsive vertical distribution based on mobile height
    const reactorY = Math.round(height * 0.17);
    const titleY = Math.round(height * 0.30);
    const badgeY = Math.round(height * 0.36);
    const taglineY = Math.round(height * 0.41);

    const playBtnY = Math.round(height * 0.52);
    const secRow1Y = Math.round(height * 0.63);
    const secRow2Y = Math.round(height * 0.72);

    // 1. Quantum Kinetic Core (No overlapping ambient bubbles!)
    this.createQuantumReactor(centerX, reactorY, 0.85);

    // 2. Bold Title
    const titleFontSize = Math.min(42, Math.floor(width * 0.11)) + 'px';

    const titleShadow = this.add.text(centerX, titleY + 2, 'ORB CLASH', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: titleFontSize,
      fontStyle: '900',
      color: '#00d2ff'
    }).setOrigin(0.5).setAlpha(0.35);

    const title = this.add.text(centerX, titleY, 'ORB CLASH', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: titleFontSize,
      fontStyle: '900',
      color: '#FFFFFF'
    }).setOrigin(0.5);

    this.tweens.add({
      targets: [title, titleShadow],
      scaleX: 1.025,
      scaleY: 1.025,
      duration: 1600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // 3. Subtitle Pill
    const pill = this.add.graphics();
    pill.fillStyle(0x0c152a, 0.95);
    pill.fillRoundedRect(centerX - 95, badgeY - 12, 190, 24, 12);
    pill.lineStyle(1.5, 0x00d2ff, 0.75);
    pill.strokeRoundedRect(centerX - 95, badgeY - 12, 190, 24, 12);

    this.add.text(centerX, badgeY, 'CHAIN REACTION TACTICS', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '11px',
      fontStyle: '800',
      color: '#00d2ff',
      letterSpacing: 1.2
    }).setOrigin(0.5);

    // 4. Tagline
    this.add.text(centerX, taglineY, 'PLACE  |  EXPLODE  |  CAPTURE  |  DOMINATE', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '11px',
      fontStyle: '800',
      color: '#8e9bb0',
      letterSpacing: 1.2
    }).setOrigin(0.5);

    // 5. Hero Action Button: PLAY MATCH
    const deckW = Math.min(340, width - 36);
    this.createNeonPrimaryButton(centerX, playBtnY, deckW, 54, 'PLAY MATCH', () => {
      this.scene.start('SetupScene');
    });

    // 6. Secondary Tier 1: Twin Feature Cards Side-by-Side (How to Play + Best Scores)
    const gap = 14;
    const twinCardW = Math.floor((deckW - gap) / 2);
    const leftTwinX = centerX - deckW / 2 + twinCardW / 2;
    const rightTwinX = centerX + deckW / 2 - twinCardW / 2;

    this.createModernCardButton(leftTwinX, secRow1Y, twinCardW, 46, 'HOW TO PLAY', 0x00ff88, () => {
      this.dialogManager.showHowToPlay(() => {});
    });

    this.createModernCardButton(rightTwinX, secRow1Y, twinCardW, 46, 'BEST SCORES', 0xffd600, () => {
      this.dialogManager.showBestResults(() => {});
    });

    // 7. Secondary Tier 2: Settings Utility Card
    this.createModernCardButton(centerX, secRow2Y, deckW, 44, 'SETTINGS', 0x818cf8, () => {
      this.dialogManager.showSettings(() => {});
    });
  }

  /**
   * Radiant Neon Primary Action Button (Electric Cyan with animated outer bloom)
   */
  private createNeonPrimaryButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);

    // Multi-layered outer pulse glow
    const outerGlow = this.add.graphics();
    outerGlow.fillStyle(0x00d2ff, 0.28);
    outerGlow.fillRoundedRect(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10, 18);
    container.add(outerGlow);

    this.tweens.add({
      targets: outerGlow,
      alpha: 0.12,
      duration: 1100,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Solid electric cyan body
    const body = this.add.graphics();
    body.fillStyle(0x00d2ff, 1.0);
    body.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    body.lineStyle(1.8, 0xffffff, 0.85);
    body.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
    container.add(body);

    // High-contrast typography
    const text = this.add.text(0, 0, label, {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '16px',
      fontStyle: '900',
      color: '#021324',
      letterSpacing: 2.2
    }).setOrigin(0.5);
    container.add(text);

    // Interactive Zone
    const hitZone = this.add.zone(0, 0, w, h);
    hitZone.setInteractive({ useHandCursor: true });
    hitZone.on('pointerdown', () => {
      SoundManager.getInstance()?.playButton();
      onClick();
    });
    hitZone.on('pointerover', () => {
      container.setScale(1.03);
      outerGlow.setAlpha(0.5);
    });
    hitZone.on('pointerout', () => {
      container.setScale(1.0);
      outerGlow.setAlpha(0.28);
    });
    container.add(hitZone);

    return container;
  }

  /**
   * Tactical Frosted Glass Card Button with Dynamic Colored Neon Glow
   */
  private createModernCardButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    accentColor: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);

    const isCompact = w < 180;

    const bg = this.add.graphics();
    bg.fillStyle(0x0c1426, 0.92);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
    bg.lineStyle(1.5, 0x1f2e4e, 0.85);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
    container.add(bg);

    // Left neon indicator pip
    const accentPip = this.add.graphics();
    accentPip.fillStyle(accentColor, 0.9);
    accentPip.fillRoundedRect(-w / 2 + (isCompact ? 8 : 12), -8, 3.5, 16, 1.75);
    container.add(accentPip);

    const text = this.add.text(isCompact ? 4 : 0, 0, label, {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: isCompact ? '11px' : '13px',
      fontStyle: '800',
      color: '#b0c2de',
      letterSpacing: isCompact ? 0.6 : 1.4
    }).setOrigin(0.5);
    container.add(text);

    const hitZone = this.add.zone(0, 0, w, h);
    hitZone.setInteractive({ useHandCursor: true });
    hitZone.on('pointerdown', () => {
      SoundManager.getInstance()?.playButton();
      onClick();
    });
    hitZone.on('pointerover', () => {
      container.setScale(1.025);
      bg.clear();
      bg.fillStyle(0x15223c, 0.98);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
      bg.lineStyle(2, accentColor, 0.9);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
      accentPip.clear();
      accentPip.fillStyle(accentColor, 1.0);
      accentPip.fillRoundedRect(-w / 2 + (isCompact ? 8 : 12), -10, 4.5, 20, 2);
      text.setColor('#FFFFFF');
    });
    hitZone.on('pointerout', () => {
      container.setScale(1.0);
      bg.clear();
      bg.fillStyle(0x0c1426, 0.92);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
      bg.lineStyle(1.5, 0x1f2e4e, 0.85);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
      accentPip.clear();
      accentPip.fillStyle(accentColor, 0.9);
      accentPip.fillRoundedRect(-w / 2 + (isCompact ? 8 : 12), -8, 3.5, 16, 1.75);
      text.setColor('#b0c2de');
    });
    container.add(hitZone);

    return container;
  }
}
