import Phaser from 'phaser';
import { Board } from '../core/Board';
import { Player } from '../core/Player';
import { PLAYER_COLORS } from '../config/playerConfig';

export class PlayerIndicator {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.container = this.scene.add.container(0, 0);
  }

  public update(
    players: Player[],
    activePlayerId: number,
    board: Board,
    width: number,
    isLandscape: boolean,
    startX: number,
    startY: number,
    customCardWidth?: number
  ): void {
    this.container.removeAll(true);

    const count = players.length;

    players.forEach((player, idx) => {
      let x = startX;
      let y = startY;
      let cardWidth = customCardWidth || 260;
      const cardHeight = isLandscape ? 58 : 52;

      if (isLandscape) {
        x = startX;
        y = startY + idx * (cardHeight + 10);
        cardWidth = customCardWidth || 260;
      } else {
        cardWidth = Math.min(150, Math.floor((width - 32 - (count - 1) * 8) / count));
        const totalRowWidth = count * cardWidth + (count - 1) * 8;
        const rowStartX = (width - totalRowWidth) / 2;
        x = rowStartX + idx * (cardWidth + 8);
        y = startY;
      }

      const isActive = player.id === activePlayerId;
      const isEliminated = player.isEliminated;
      const colorDef = PLAYER_COLORS[player.colorName];
      const colorRgb = colorDef ? colorDef.rgb : 0xffffff;

      const card = this.scene.add.container(x, y);

      // 1. Clean Frosted Glass Card Chassis
      const bg = this.scene.add.graphics();
      if (isEliminated) {
        bg.fillStyle(0x090e18, 0.6);
        bg.fillRoundedRect(0, 0, cardWidth, cardHeight, 10);
        bg.lineStyle(1, 0x1a2232, 0.6);
        bg.strokeRoundedRect(0, 0, cardWidth, cardHeight, 10);
      } else if (isActive) {
        bg.fillStyle(0x101a2e, 0.96);
        bg.fillRoundedRect(0, 0, cardWidth, cardHeight, 10);
        bg.lineStyle(2, colorRgb, 1.0);
        bg.strokeRoundedRect(0, 0, cardWidth, cardHeight, 10);
      } else {
        bg.fillStyle(0x0c1424, 0.88);
        bg.fillRoundedRect(0, 0, cardWidth, cardHeight, 10);
        bg.lineStyle(1.2, 0x1c2b46, 0.85);
        bg.strokeRoundedRect(0, 0, cardWidth, cardHeight, 10);
      }
      card.add(bg);

      // 2. Shiny 3D Player Orb Icon
      const orbX = isLandscape ? 22 : 18;
      const orbY = cardHeight / 2;
      const orbGfx = this.scene.add.graphics();

      if (!isEliminated) {
        // Outer soft glow
        orbGfx.fillStyle(colorRgb, isActive ? 0.3 : 0.15);
        orbGfx.fillCircle(orbX, orbY, 12);
        // Saturated core
        orbGfx.fillStyle(colorRgb, 1.0);
        orbGfx.fillCircle(orbX, orbY, 8);
        // 3D specular highlight
        orbGfx.fillStyle(0xffffff, 0.9);
        orbGfx.fillCircle(orbX - 2.5, orbY - 2.5, 2.5);
      } else {
        orbGfx.fillStyle(0x475569, 0.4);
        orbGfx.fillCircle(orbX, orbY, 7);
      }
      card.add(orbGfx);

      // 3. Player Name & Stats
      const nameX = isLandscape ? 40 : 32;
      const nameY = isLandscape ? 12 : 8;

      let displayName = player.name;
      if (player.name.includes('(You)')) {
        displayName = 'Player 1 (You)';
      }

      const nameText = this.scene.add.text(nameX, nameY, displayName, {
        fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
        fontSize: isLandscape ? '14px' : '11px',
        fontStyle: '800',
        color: isEliminated ? '#64748b' : isActive ? '#FFFFFF' : '#cbd5e1'
      });
      card.add(nameText);

      if (isEliminated) {
        const elimBadge = this.scene.add.text(isLandscape ? nameX : cardWidth / 2, isLandscape ? 32 : 28, 'ELIMINATED', {
          fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
          fontSize: '11px',
          fontStyle: '800',
          color: '#ef4444',
          letterSpacing: 1
        });
        if (!isLandscape) elimBadge.setOrigin(0.5, 0);
        card.add(elimBadge);
      } else {
        const orbs = board.getPlayerOrbCount(player.id);
        const cells = board.getPlayerCellCount(player.id);

        const statsText = this.scene.add.text(nameX, isLandscape ? 32 : 28, `${orbs} orbs  |  ${cells} cells`, {
          fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
          fontSize: isLandscape ? '12px' : '10px',
          fontStyle: '700',
          color: isActive ? '#00d2ff' : '#8899aa'
        });
        card.add(statsText);
      }

      // 4. Clean Active Pill Tag on right side
      if (isActive && isLandscape && !isEliminated) {
        const tagW = 46;
        const tagH = 20;
        const tagX = cardWidth - 14 - tagW / 2;
        const tagY = cardHeight / 2;

        const tagGfx = this.scene.add.graphics();
        tagGfx.fillStyle(colorRgb, 0.2);
        tagGfx.fillRoundedRect(tagX - tagW / 2, tagY - tagH / 2, tagW, tagH, 10);
        tagGfx.lineStyle(1, colorRgb, 0.8);
        tagGfx.strokeRoundedRect(tagX - tagW / 2, tagY - tagH / 2, tagW, tagH, 10);
        card.add(tagGfx);

        const tagText = this.scene.add.text(tagX, tagY, 'TURN', {
          fontFamily: "'Outfit', 'Rajdhani', system-ui, sans-serif",
          fontSize: '9px',
          fontStyle: '900',
          color: colorDef ? colorDef.hex : '#FFFFFF',
          letterSpacing: 1
        }).setOrigin(0.5);
        card.add(tagText);
      }

      this.container.add(card);
    });
  }

  public destroy(): void {
    this.container.destroy();
  }
}
