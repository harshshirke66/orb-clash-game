import Phaser from 'phaser';
import { PLAYER_COLORS } from '../config/playerConfig';
import { PlayerColorName } from '../types/game';

export interface OrbRenderOptions {
  orbCount: number;
  colorName: PlayerColorName | null;
  isCritical: boolean;
  cellSize: number;
  centerX: number;
  centerY: number;
}

export class OrbRenderer {
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  /**
   * Builds a container with the required orbs arranged according to orbCount.
   * Includes glow effects and critical mass pulse tweens.
   */
  public createOrbContainer(options: OrbRenderOptions): Phaser.GameObjects.Container {
    const { orbCount, colorName, isCritical, cellSize, centerX, centerY } = options;
    const container = this.scene.add.container(centerX, centerY);

    if (orbCount <= 0 || !colorName) {
      return container;
    }

    const colorDef = PLAYER_COLORS[colorName] || PLAYER_COLORS.red;
    const baseColor = colorDef.rgb;
    const orbRadius = cellSize * 0.15;
    const offset = cellSize * 0.18;

    const orbPositions: { x: number; y: number }[] = [];

    switch (orbCount) {
      case 1:
        orbPositions.push({ x: 0, y: 0 });
        break;
      case 2:
        orbPositions.push({ x: -offset, y: -offset });
        orbPositions.push({ x: offset, y: offset });
        break;
      case 3:
        orbPositions.push({ x: 0, y: -offset * 1.1 });
        orbPositions.push({ x: -offset, y: offset * 0.8 });
        orbPositions.push({ x: offset, y: offset * 0.8 });
        break;
      case 4:
      default:
        orbPositions.push({ x: 0, y: -offset });
        orbPositions.push({ x: offset, y: 0 });
        orbPositions.push({ x: 0, y: offset });
        orbPositions.push({ x: -offset, y: 0 });
        break;
    }

    // Outer subtle glow circle behind orbs
    const glow = this.scene.add.graphics();
    glow.fillStyle(baseColor, isCritical ? 0.35 : 0.15);
    glow.fillCircle(0, 0, cellSize * 0.38);
    container.add(glow);

    // Render individual orbs
    for (const pos of orbPositions) {
      const orbGfx = this.scene.add.graphics();

      // Outer glow
      orbGfx.fillStyle(baseColor, 0.4);
      orbGfx.fillCircle(pos.x, pos.y, orbRadius * 1.35);

      // Core sphere
      orbGfx.fillStyle(baseColor, 1.0);
      orbGfx.fillCircle(pos.x, pos.y, orbRadius);

      // Specular highlight
      orbGfx.fillStyle(0xffffff, 0.7);
      orbGfx.fillCircle(pos.x - orbRadius * 0.3, pos.y - orbRadius * 0.3, orbRadius * 0.35);

      container.add(orbGfx);
    }

    // Critical mass active animation: subtle pulsing and rotation
    if (isCritical) {
      this.scene.tweens.add({
        targets: container,
        scaleX: 1.08,
        scaleY: 1.08,
        duration: 400,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });

      this.scene.tweens.add({
        targets: container,
        angle: 360,
        duration: 3500,
        repeat: -1,
        ease: 'Linear'
      });
    }

    return container;
  }
}

