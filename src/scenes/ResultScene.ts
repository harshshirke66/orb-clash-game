import Phaser from 'phaser';
import { GameStats, PlayerId, AIDifficulty, GameMode } from '../types/game';
import { Player } from '../core/Player';
import { PLAYER_COLORS } from '../config/playerConfig';
import { SoundManager } from '../audio/SoundManager';
import { ParticleRenderer } from '../rendering/ParticleRenderer';

interface ResultSceneData {
  stats: GameStats;
  winnerId: PlayerId | null;
  players: Player[];
  mode: GameMode;
  playerCount: number;
  difficulty: AIDifficulty;
}

export class ResultScene extends Phaser.Scene {
  public static readonly KEY = 'ResultScene';
  private dataPayload!: ResultSceneData;

  constructor() {
    super(ResultScene.KEY);
  }

  public init(data: ResultSceneData): void {
    this.dataPayload = data;
  }

  public create(): void {
    const { width, height } = this.scale;
    const { stats, winnerId, players, mode, playerCount, difficulty } = this.dataPayload;
    const isLandscape = width > height * 1.05;

    const winner = players.find((p) => p.id === winnerId);
    const isHumanWinner = mode === 'vs_ai' ? (winner ? winner.id === 1 : false) : (winner !== undefined);
    const isTriumph = mode === 'vs_ai' ? isHumanWinner : true;
    const colorDef = winner ? PLAYER_COLORS[winner.colorName] : PLAYER_COLORS.red;
    const winnerColorRgb = colorDef ? colorDef.rgb : 0xffffff;

    // 1. Cyber Ambient Atmosphere
    this.drawAtmosphericBackground(width, height, isTriumph, winnerColorRgb);

    // 2. Celebratory Confetti & Sparks
    const particles = new ParticleRenderer(this);
    particles.emitVictoryConfetti(width, height);
    this.createRisingSparks(width, height, isTriumph ? 0xffd600 : winnerColorRgb);

    // 3. Victory Title
    let winnerTitle = 'MATCH FINISHED';
    if (winner) {
      if (mode === 'vs_ai') {
        winnerTitle = winner.id === 1 ? 'VICTORY!' : 'AI DOMINATED';
      } else {
        winnerTitle = `${winner.name.toUpperCase()} WINS!`;
      }
    }

    // 4. Responsive Layout
    if (isLandscape) {
      this.renderLandscapeResults(width, height, winnerTitle, isHumanWinner, colorDef, winnerColorRgb, stats, mode, playerCount, difficulty);
    } else {
      this.renderPortraitResults(width, height, winnerTitle, isHumanWinner, colorDef, winnerColorRgb, stats, mode, playerCount, difficulty);
    }

    // 5. Dynamic Window Resize
    this.scale.on('resize', () => {
      this.scene.restart();
    });
  }

  private drawAtmosphericBackground(width: number, height: number, isHumanWinner: boolean, winnerColorRgb: number): void {
    const bg = this.add.graphics();
    bg.fillStyle(0x060913, 1.0);
    bg.fillRect(0, 0, width, height);

    // Central radiant bloom
    const glow = this.add.graphics();
    const primaryGlowColor = isHumanWinner ? 0xffd600 : winnerColorRgb;
    glow.fillStyle(primaryGlowColor, 0.05);
    glow.fillCircle(width / 2, height * 0.45, Math.max(width, height) * 0.55);

    glow.fillStyle(0x00d2ff, 0.035);
    glow.fillCircle(width * 0.3, height * 0.75, Math.min(width, height) * 0.45);

    // Subtle Cyber Grid
    const grid = this.add.graphics();
    grid.lineStyle(1, 0x141f36, 0.22);
    const gridSize = 48;
    for (let x = 0; x < width; x += gridSize) {
      grid.lineBetween(x, 0, x, height);
    }
    for (let y = 0; y < height; y += gridSize) {
      grid.lineBetween(0, y, width, y);
    }
  }

  private createRisingSparks(width: number, height: number, themeColor: number): void {
    const colors = [themeColor, 0xffd600, 0x00d2ff, 0xffffff];
    for (let i = 0; i < 22; i++) {
      const p = this.add.graphics();
      const color = colors[i % colors.length];
      p.fillStyle(color, 0.3 + Math.random() * 0.5);
      p.fillCircle(0, 0, 1.5 + Math.random() * 2);

      const startX = Math.random() * width;
      const startY = height * 0.4 + Math.random() * (height * 0.6);
      p.setPosition(startX, startY);

      this.tweens.add({
        targets: p,
        y: startY - (120 + Math.random() * 180),
        x: startX + (Math.random() - 0.5) * 80,
        alpha: 0,
        duration: 2500 + Math.random() * 3000,
        repeat: -1,
        ease: 'Quad.easeOut'
      });
    }
  }

  /**
   * Intricately crafted 3D Metallic Golden Trophy & Crest with layered facets and gleams (Zero emojis)
   */
  private createRealisticVictoryTrophy(
    x: number,
    y: number,
    isHumanWinner: boolean,
    winnerColor: number,
    scale: number = 1.0
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    container.setScale(scale);

    const primaryGold = isHumanWinner ? 0xffd600 : winnerColor;
    const darkGold = isHumanWinner ? 0xd97706 : 0x0284c7;
    const lightGold = isHumanWinner ? 0xfff085 : 0x7dd3fc;

    // 1. Rotating Gyro Radiance Ring
    const sunburst = this.add.graphics();
    sunburst.lineStyle(1.5, primaryGold, 0.25);
    sunburst.strokeCircle(0, 0, 68);

    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const r1 = 64;
      const r2 = i % 2 === 0 ? 76 : 70;
      sunburst.lineBetween(
        Math.cos(angle) * r1,
        Math.sin(angle) * r1,
        Math.cos(angle) * r2,
        Math.sin(angle) * r2
      );
    }
    container.add(sunburst);

    this.tweens.add({
      targets: sunburst,
      angle: 360,
      duration: 20000,
      repeat: -1,
      ease: 'Linear'
    });

    // 2. Expanding Ambient Pulse Ring
    const pulseRing = this.add.graphics();
    pulseRing.lineStyle(2, primaryGold, 0.5);
    pulseRing.strokeCircle(0, 0, 52);
    container.add(pulseRing);

    this.tweens.add({
      targets: pulseRing,
      scaleX: 1.5,
      scaleY: 1.5,
      alpha: 0,
      duration: 1800,
      repeat: -1,
      ease: 'Sine.easeOut'
    });

    // 3. Laurel Wreath Wings
    const wreathGfx = this.add.graphics();
    // Left Wing
    wreathGfx.lineStyle(3, primaryGold, 0.85);
    wreathGfx.beginPath();
    wreathGfx.arc(-2, 10, 52, Math.PI * 0.45, Math.PI * 1.15, false);
    wreathGfx.strokePath();

    // Right Wing
    wreathGfx.beginPath();
    wreathGfx.arc(2, 10, 52, Math.PI * 0.55, Math.PI * -0.15, true);
    wreathGfx.strokePath();

    // Laurel leaves
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      const leftAngle = Math.PI * 0.55 + t * Math.PI * 0.55;
      const rightAngle = Math.PI * 0.45 - t * Math.PI * 0.55;

      const lx = -2 + Math.cos(leftAngle) * 52;
      const ly = 10 + Math.sin(leftAngle) * 52;
      wreathGfx.fillStyle(lightGold, 0.9);
      wreathGfx.fillCircle(lx, ly, 4.5);

      const rx = 2 + Math.cos(rightAngle) * 52;
      const ry = 10 + Math.sin(rightAngle) * 52;
      wreathGfx.fillStyle(lightGold, 0.9);
      wreathGfx.fillCircle(rx, ry, 4.5);
    }
    container.add(wreathGfx);

    // 4. Trophy Chalice / Pedestal Body (Multi-layered 3D shading)
    const trophyBody = this.add.graphics();

    // Lower Pedestal Base
    trophyBody.fillStyle(0x0f172a, 0.95);
    trophyBody.fillRoundedRect(-32, 38, 64, 14, 4);
    trophyBody.lineStyle(1.5, primaryGold, 0.9);
    trophyBody.strokeRoundedRect(-32, 38, 64, 14, 4);

    // Pedestal stem
    trophyBody.fillStyle(darkGold, 0.95);
    trophyBody.fillRect(-10, 24, 20, 15);
    trophyBody.fillStyle(lightGold, 0.9);
    trophyBody.fillRect(-3, 24, 6, 15);

    // Chalice Cup Outer Contour
    trophyBody.fillStyle(darkGold, 1.0);
    trophyBody.fillCircle(0, 4, 32);

    // Chalice Front Core
    trophyBody.fillStyle(primaryGold, 1.0);
    trophyBody.fillCircle(0, 3, 28);

    // Specular Highlight Rim
    trophyBody.fillStyle(lightGold, 0.9);
    trophyBody.fillCircle(-6, -4, 18);
    trophyBody.fillStyle(0xffffff, 0.95);
    trophyBody.fillCircle(-10, -8, 8);
    container.add(trophyBody);

    // 5. 3D Beveled Golden Star Emblem (Crowning Glory)
    const starGfx = this.add.graphics();
    const starRadiusOuter = 26;
    const starRadiusInner = 12;
    const starPoints = 5;

    // Draw faceted 3D star with alternating light and dark triangles
    for (let i = 0; i < starPoints; i++) {
      const outerAngle = (i / starPoints) * Math.PI * 2 - Math.PI / 2;
      const innerAngleLeft = ((i - 0.5) / starPoints) * Math.PI * 2 - Math.PI / 2;
      const innerAngleRight = ((i + 0.5) / starPoints) * Math.PI * 2 - Math.PI / 2;

      const ox = Math.cos(outerAngle) * starRadiusOuter;
      const oy = Math.sin(outerAngle) * starRadiusOuter - 2;

      const ilx = Math.cos(innerAngleLeft) * starRadiusInner;
      const ily = Math.sin(innerAngleLeft) * starRadiusInner - 2;

      const irx = Math.cos(innerAngleRight) * starRadiusInner;
      const iry = Math.sin(innerAngleRight) * starRadiusInner - 2;

      // Left facet (Light gold)
      starGfx.fillStyle(lightGold, 1.0);
      starGfx.beginPath();
      starGfx.moveTo(0, -2);
      starGfx.lineTo(ox, oy);
      starGfx.lineTo(ilx, ily);
      starGfx.closePath();
      starGfx.fillPath();

      // Right facet (Deep metallic amber)
      starGfx.fillStyle(darkGold, 1.0);
      starGfx.beginPath();
      starGfx.moveTo(0, -2);
      starGfx.lineTo(ox, oy);
      starGfx.lineTo(irx, iry);
      starGfx.closePath();
      starGfx.fillPath();
    }

    // Star Center Core Gem
    starGfx.fillStyle(0xffffff, 0.95);
    starGfx.fillCircle(0, -2, 5);
    container.add(starGfx);

    // 6. Twinkling Diamond Star Flare
    const flare = this.add.graphics();
    flare.fillStyle(0xffffff, 0.95);
    flare.fillTriangle(0, -14, 3, 0, -3, 0);
    flare.fillTriangle(0, 14, 3, 0, -3, 0);
    flare.fillTriangle(-14, 0, 0, 3, 0, -3);
    flare.fillTriangle(14, 0, 0, 3, 0, -3);
    flare.setPosition(24, -28);
    container.add(flare);

    this.tweens.add({
      targets: flare,
      scaleX: 1.4,
      scaleY: 1.4,
      alpha: 0.3,
      angle: 90,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Gentle floating breathe tween for the entire trophy
    this.tweens.add({
      targets: container,
      y: y - 6,
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    return container;
  }

  /**
   * High-Tech Glassmorphic Metric Stat Card with Clean Neon Accent Bar (Zero emojis!)
   */
  private createMetricCard(
    x: number,
    y: number,
    w: number,
    h: number,
    accentColor: number,
    label: string,
    value: string,
    isHighlighted: boolean = false
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);

    const bg = this.add.graphics();
    bg.fillStyle(isHighlighted ? 0x131d33 : 0x0d1426, 0.95);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);

    if (isHighlighted) {
      bg.lineStyle(2, 0xffd600, 0.85);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
      bg.fillStyle(0xffd600, 0.08);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    } else {
      bg.lineStyle(1.5, 0x1f2e4e, 0.9);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
    }
    container.add(bg);

    // Left Neon Accent Bar (Crisp geometric indicator, no emoji!)
    const barGfx = this.add.graphics();
    barGfx.fillStyle(accentColor, 0.95);
    barGfx.fillRoundedRect(-w / 2 + 12, -h / 2 + 14, 3, h - 28, 1.5);
    container.add(barGfx);

    // Stat Label (Clean Muted Uppercase)
    const textStartX = -w / 2 + 22;
    const labelText = this.add.text(textStartX, -h / 2 + 16, label, {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '10px',
      fontStyle: '800',
      color: isHighlighted ? '#FFD600' : '#8E9BB0',
      letterSpacing: 1.0
    }).setOrigin(0, 0.5);
    container.add(labelText);

    // Auto-fit font size to card width so numbers like "5000 WAVES" never overflow
    let valFontSize = isHighlighted ? '20px' : '18px';
    if (value.length > 9) {
      valFontSize = '14px';
    } else if (value.length > 6) {
      valFontSize = '16px';
    }

    // Stat Value (Clean Digital Number)
    const valueText = this.add.text(textStartX, h / 2 - 18, value, {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: valFontSize,
      fontStyle: '900',
      color: isHighlighted ? '#FFFFFF' : '#E2E8F0',
      letterSpacing: 0.5
    }).setOrigin(0, 0.5);
    container.add(valueText);

    return container;
  }

  private renderLandscapeResults(
    width: number,
    height: number,
    winnerTitle: string,
    isHumanWinner: boolean,
    colorDef: { hex: string; rgb: number } | undefined,
    winnerColorRgb: number,
    stats: GameStats,
    mode: GameMode,
    playerCount: number,
    difficulty: AIDifficulty
  ): void {
    const cardWidth = Math.min(840, Math.floor(width * 0.88));
    const cardHeight = Math.min(520, Math.floor(height * 0.88));
    const centerX = width / 2;
    const centerY = height / 2;
    const topY = centerY - cardHeight / 2;

    // Master Frosted Cyber Chassis
    const chassis = this.add.graphics();
    chassis.fillStyle(0x00d2ff, 0.04);
    chassis.fillRoundedRect(centerX - cardWidth / 2 - 8, topY - 8, cardWidth + 16, cardHeight + 16, 26);
    chassis.fillStyle(0x0c1222, 0.95);
    chassis.fillRoundedRect(centerX - cardWidth / 2, topY, cardWidth, cardHeight, 22);
    chassis.lineStyle(1.5, 0x1f3052, 0.95);
    chassis.strokeRoundedRect(centerX - cardWidth / 2, topY, cardWidth, cardHeight, 22);

    // Top gold/cyan accent beam
    chassis.lineStyle(2, isHumanWinner ? 0xffd600 : winnerColorRgb, 0.9);
    chassis.lineBetween(centerX - 100, topY, centerX + 100, topY);

    // Center divider line between Left Hero and Right Debrief Grid
    chassis.lineStyle(1, 0x17243c, 0.85);
    chassis.lineBetween(centerX - 20, topY + 24, centerX - 20, topY + cardHeight - 24);

    // ==================== LEFT HERO AREA ====================
    const leftCenterX = centerX - cardWidth / 4 - 10;

    const isAiGame = mode === 'vs_ai';
    const isTriumph = isAiGame ? isHumanWinner : true;
    const badgeText = isAiGame
      ? (isHumanWinner ? 'TACTICAL VICTORY' : 'AI DOMINATION')
      : 'TACTICAL CHAMPION';
    const badgeBorderColor = isTriumph ? 0xffd600 : 0x00d2ff;
    const badgeTextColor = isTriumph ? '#FFD600' : '#00D2FF';
    const rankText = isAiGame
      ? (isHumanWinner ? 'GRADE S // APEX STRATEGIST' : 'MATCH RECORD ARCHIVED')
      : 'CHAMPION // VICTORY SECURED';

    // 1. Realistic 3D Golden Trophy
    this.createRealisticVictoryTrophy(leftCenterX, topY + 120, isTriumph, winnerColorRgb, 1.15);

    // 2. Victory Pill Badge (Zero emojis!)
    const badgeY = topY + 230;
    const badge = this.add.graphics();
    const badgeBg = isTriumph ? 0x221a00 : 0x021a2c;
    badge.fillStyle(badgeBg, 0.9);
    badge.fillRoundedRect(leftCenterX - 110, badgeY - 13, 220, 26, 13);
    badge.lineStyle(1.5, badgeBorderColor, 0.8);
    badge.strokeRoundedRect(leftCenterX - 110, badgeY - 13, 220, 26, 13);

    this.add.text(leftCenterX, badgeY, badgeText, {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '11px',
      fontStyle: '800',
      color: badgeTextColor,
      letterSpacing: 1.5
    }).setOrigin(0.5);

    // 3. Victory Title
    const titleY = topY + 280;
    const titleShadow = this.add.text(leftCenterX, titleY + 2, winnerTitle, {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '40px',
      fontStyle: '900',
      color: isHumanWinner ? '#FFD600' : '#00D2FF'
    }).setOrigin(0.5).setAlpha(0.35);

    const titleText = this.add.text(leftCenterX, titleY, winnerTitle, {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '40px',
      fontStyle: '900',
      color: colorDef ? colorDef.hex : '#FFFFFF'
    }).setOrigin(0.5);

    this.tweens.add({
      targets: [titleText, titleShadow],
      scaleX: 1.03,
      scaleY: 1.03,
      duration: 1600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // 4. Subtitle Tagline
    this.add.text(leftCenterX, topY + 325, 'CHAIN REACTION DOMINATION', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '11px',
      fontStyle: '800',
      color: '#8E9BB0',
      letterSpacing: 2
    }).setOrigin(0.5);

    // 5. Rank Badge / Lore snippet (Zero emojis!)
    const rankY = topY + cardHeight - 52;
    const rankBg = this.add.graphics();
    rankBg.fillStyle(0x10172a, 0.9);
    rankBg.fillRoundedRect(leftCenterX - 140, rankY - 16, 280, 32, 16);
    rankBg.lineStyle(1, 0x1f2e4e, 0.7);
    rankBg.strokeRoundedRect(leftCenterX - 140, rankY - 16, 280, 32, 16);

    this.add.text(leftCenterX, rankY, rankText, {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '11px',
      fontStyle: '700',
      color: isTriumph ? '#FFD600' : '#94A3B8',
      letterSpacing: 1.2
    }).setOrigin(0.5);

    // ==================== RIGHT DEBRIEF GRID ====================
    const rightCenterX = centerX + cardWidth / 4 - 10;
    const rightWidth = cardWidth / 2 - 50;

    // Header Title (Zero emojis!)
    this.add.text(rightCenterX, topY + 34, 'MISSION DEBRIEF', {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '13px',
      fontStyle: '800',
      color: '#00D2FF',
      letterSpacing: 2
    }).setOrigin(0.5);

    // 2x2 Metric Cards Grid
    const gridCardW = Math.floor((rightWidth - 14) / 2);
    const gridCardH = 74;
    const col1X = rightCenterX - rightWidth / 2 + gridCardW / 2;
    const col2X = rightCenterX + rightWidth / 2 - gridCardW / 2;
    const row1Y = topY + 88;
    const row2Y = row1Y + gridCardH + 12;

    const totalCaptured = Object.values(stats.playerCellsCaptured).reduce((a, b) => a + b, 0);

    // Card 1: Time (Cyan accent)
    this.createMetricCard(col1X, row1Y, gridCardW, gridCardH, 0x00d2ff, 'MATCH TIME', `${stats.durationSeconds}s`);
    // Card 2: Moves (Indigo accent)
    this.createMetricCard(col2X, row1Y, gridCardW, gridCardH, 0x818cf8, 'TOTAL MOVES', `${stats.totalMoves}`);
    // Card 3: Max Cascade (Highlighted Gold!)
    this.createMetricCard(col1X, row2Y, gridCardW, gridCardH, 0xffd600, 'MAX CASCADE', `${stats.maxChainReaction} WAVES`, true);
    // Card 4: Cells Captured (Emerald accent)
    this.createMetricCard(col2X, row2Y, gridCardW, gridCardH, 0x00ff88, 'CELLS CAPTURED', `${totalCaptured}`);

    // Banner: Total Explosions (Zero emojis!)
    const expBannerY = row2Y + gridCardH / 2 + 30;
    const expBanner = this.add.graphics();
    expBanner.fillStyle(0x10172a, 0.95);
    expBanner.fillRoundedRect(rightCenterX - rightWidth / 2, expBannerY - 16, rightWidth, 32, 10);
    expBanner.lineStyle(1, 0x1f2e4e, 0.8);
    expBanner.strokeRoundedRect(rightCenterX - rightWidth / 2, expBannerY - 16, rightWidth, 32, 10);

    this.add.text(rightCenterX, expBannerY, `TOTAL DETONATIONS: ${stats.totalExplosions}`, {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '11px',
      fontStyle: '800',
      color: '#CBD5E1',
      letterSpacing: 1.5
    }).setOrigin(0.5);

    // Action Buttons (Zero emojis!)
    const btnW = Math.floor((rightWidth - 14) / 2);
    const btnY = topY + cardHeight - 44;

    this.createNeonPrimaryButton(col1X, btnY, btnW, 50, 'PLAY AGAIN', () => {
      this.scene.start('GameScene', { mode, playerCount, difficulty });
    });

    this.createModernCardButton(col2X, btnY, btnW, 50, 'MAIN MENU', 0x00d2ff, () => {
      this.scene.start('MenuScene');
    });
  }

  private renderPortraitResults(
    width: number,
    height: number,
    winnerTitle: string,
    isHumanWinner: boolean,
    _colorDef: { hex: string; rgb: number } | undefined,
    winnerColorRgb: number,
    stats: GameStats,
    mode: GameMode,
    playerCount: number,
    difficulty: AIDifficulty
  ): void {
    const isAiGame = mode === 'vs_ai';
    const isTriumph = isAiGame ? isHumanWinner : true;
    const badgeText = isAiGame
      ? (isHumanWinner ? 'TACTICAL VICTORY' : 'AI DOMINATION')
      : 'TACTICAL CHAMPION';
    const badgeBorderColor = isTriumph ? 0xffd600 : 0x00d2ff;
    const badgeTextColor = isTriumph ? '#FFD600' : '#00D2FF';

    // Snug, cohesive mobile card dimensions (ZERO dead void!)
    const cardWidth = Math.min(370, width - 24);
    const cardHeight = Math.min(506, height - 24);
    const centerX = width / 2;
    const topY = Math.max(12, Math.floor((height - cardHeight) / 2));

    // Master Chassis
    const chassis = this.add.graphics();
    chassis.fillStyle(0x00d2ff, 0.04);
    chassis.fillRoundedRect(centerX - cardWidth / 2 - 6, topY - 6, cardWidth + 12, cardHeight + 12, 22);
    chassis.fillStyle(0x0c1222, 0.96);
    chassis.fillRoundedRect(centerX - cardWidth / 2, topY, cardWidth, cardHeight, 18);
    chassis.lineStyle(1.5, 0x1f3052, 0.95);
    chassis.strokeRoundedRect(centerX - cardWidth / 2, topY, cardWidth, cardHeight, 18);

    chassis.lineStyle(2, isTriumph ? 0xffd600 : winnerColorRgb, 0.9);
    chassis.lineBetween(centerX - 60, topY, centerX + 60, topY);

    // 1. Realistic 3D Golden Trophy (Properly nested inside the card)
    this.createRealisticVictoryTrophy(centerX, topY + 66, isTriumph, winnerColorRgb, 0.80);

    // 2. Victory Pill Badge (Zero emojis!)
    const badgeY = topY + 138;
    const badge = this.add.graphics();
    badge.fillStyle(isTriumph ? 0x221a00 : 0x021a2c, 0.9);
    badge.fillRoundedRect(centerX - 95, badgeY - 12, 190, 24, 12);
    badge.lineStyle(1.5, badgeBorderColor, 0.8);
    badge.strokeRoundedRect(centerX - 95, badgeY - 12, 190, 24, 12);

    this.add.text(centerX, badgeY, badgeText, {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '11px',
      fontStyle: '800',
      color: badgeTextColor,
      letterSpacing: 1.2
    }).setOrigin(0.5);

    // 3. Title Text (White with golden/cyan shadow aura)
    const titleY = topY + 176;
    this.add.text(centerX, titleY + 2, winnerTitle, {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '28px',
      fontStyle: '900',
      color: isTriumph ? '#FFD600' : '#00D2FF'
    }).setOrigin(0.5).setAlpha(0.25);

    this.add.text(centerX, titleY, winnerTitle, {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '28px',
      fontStyle: '900',
      color: '#FFFFFF'
    }).setOrigin(0.5);

    // 4. Metric Cards (2x2 Grid)
    const contentW = cardWidth - 32;
    const gridCardW = Math.floor((contentW - 10) / 2);
    const gridCardH = 62;
    const col1X = centerX - contentW / 2 + gridCardW / 2;
    const col2X = centerX + contentW / 2 - gridCardW / 2;
    const row1Y = topY + 232;
    const row2Y = row1Y + gridCardH + 8;

    const totalCaptured = Object.values(stats.playerCellsCaptured).reduce((a, b) => a + b, 0);

    this.createMetricCard(col1X, row1Y, gridCardW, gridCardH, 0x00d2ff, 'MATCH TIME', `${stats.durationSeconds}s`);
    this.createMetricCard(col2X, row1Y, gridCardW, gridCardH, 0x818cf8, 'MOVES', `${stats.totalMoves}`);
    this.createMetricCard(col1X, row2Y, gridCardW, gridCardH, 0xffd600, 'MAX CASCADE', `${stats.maxChainReaction} WAVES`, true);
    this.createMetricCard(col2X, row2Y, gridCardW, gridCardH, 0x00ff88, 'CAPTURED', `${totalCaptured}`);

    // Banner: Detonations (Zero emojis!)
    const expY = row2Y + gridCardH / 2 + 20;
    const expBg = this.add.graphics();
    expBg.fillStyle(0x10172a, 0.95);
    expBg.fillRoundedRect(centerX - contentW / 2, expY - 13, contentW, 26, 8);
    expBg.lineStyle(1, 0x1f2e4e, 0.8);
    expBg.strokeRoundedRect(centerX - contentW / 2, expY - 13, contentW, 26, 8);

    this.add.text(centerX, expY, `TOTAL DETONATIONS: ${stats.totalExplosions}`, {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '11px',
      fontStyle: '800',
      color: '#CBD5E1',
      letterSpacing: 1.2
    }).setOrigin(0.5);

    // 5. Action Buttons (Evenly spaced, clean connection with no dead void!)
    const btnW = cardWidth - 36;
    const playY = expY + 44;
    const menuY = playY + 48;

    this.createNeonPrimaryButton(centerX, playY, btnW, 44, 'PLAY AGAIN', () => {
      this.scene.start('GameScene', { mode, playerCount, difficulty });
    });

    this.createModernCardButton(centerX, menuY, btnW, 40, 'MAIN MENU', 0x00d2ff, () => {
      this.scene.start('MenuScene');
    });
  }

  private createNeonPrimaryButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);

    const outerGlow = this.add.graphics();
    outerGlow.fillStyle(0x00d2ff, 0.22);
    outerGlow.fillRoundedRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 16);
    container.add(outerGlow);

    this.tweens.add({
      targets: outerGlow,
      alpha: 0.1,
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    const body = this.add.graphics();
    body.fillStyle(0x00d2ff, 1.0);
    body.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
    body.lineStyle(1.5, 0xffffff, 0.8);
    body.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
    container.add(body);

    const text = this.add.text(0, 0, label, {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '15px',
      fontStyle: '900',
      color: '#021324',
      letterSpacing: 1.5
    }).setOrigin(0.5);
    container.add(text);

    const hitZone = this.add.zone(0, 0, w, h);
    hitZone.setInteractive({ useHandCursor: true });
    hitZone.on('pointerdown', () => {
      SoundManager.getInstance()?.playButton();
      onClick();
    });
    hitZone.on('pointerover', () => {
      container.setScale(1.03);
      outerGlow.setAlpha(0.4);
    });
    hitZone.on('pointerout', () => {
      container.setScale(1.0);
      outerGlow.setAlpha(0.22);
    });
    container.add(hitZone);

    return container;
  }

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

    const bg = this.add.graphics();
    bg.fillStyle(0x11182c, 0.9);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
    bg.lineStyle(1.5, 0x223254, 0.8);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
    container.add(bg);

    const accentIndicator = this.add.graphics();
    accentIndicator.fillStyle(accentColor, 0.9);
    accentIndicator.fillRoundedRect(-w / 2 + 10, -8, 3, 16, 1.5);
    container.add(accentIndicator);

    const text = this.add.text(4, 0, label, {
      fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
      fontSize: '13px',
      fontStyle: '800',
      color: '#b0c2de',
      letterSpacing: 1.2
    }).setOrigin(0.5);
    container.add(text);

    const hitZone = this.add.zone(0, 0, w, h);
    hitZone.setInteractive({ useHandCursor: true });
    hitZone.on('pointerdown', () => {
      SoundManager.getInstance()?.playButton();
      onClick();
    });
    hitZone.on('pointerover', () => {
      container.setScale(1.02);
      bg.clear();
      bg.fillStyle(0x192440, 0.98);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
      bg.lineStyle(2, accentColor, 0.9);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
      text.setColor('#FFFFFF');
    });
    hitZone.on('pointerout', () => {
      container.setScale(1.0);
      bg.clear();
      bg.fillStyle(0x11182c, 0.9);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
      bg.lineStyle(1.5, 0x223254, 0.8);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
      text.setColor('#b0c2de');
    });
    container.add(hitZone);

    return container;
  }
}
