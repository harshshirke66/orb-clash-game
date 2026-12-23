import Phaser from 'phaser';
import { Board } from '../core/Board';
import { Player } from '../core/Player';
import { ExplosionStep, CellCoord } from '../types/game';
import { BoardRenderer } from './BoardRenderer';
import { ExplosionRenderer } from './ExplosionRenderer';
import { SoundManager } from '../audio/SoundManager';
import { PLAYER_COLORS } from '../config/playerConfig';

export class AnimationController {
  private boardRenderer: BoardRenderer;
  private explosionRenderer: ExplosionRenderer;
  private isLocked: boolean = false;

  constructor(scene: Phaser.Scene, boardRenderer: BoardRenderer) {
    this.boardRenderer = boardRenderer;
    this.explosionRenderer = new ExplosionRenderer(scene);
  }

  public get isAnimating(): boolean {
    return this.isLocked;
  }

  public async playMoveAnimation(
    target: CellCoord,
    playerId: number,
    explosionSteps: ExplosionStep[] | undefined,
    board: Board,
    players: Player[]
  ): Promise<void> {
    this.isLocked = true;
    this.boardRenderer.setInteractive(false);

    const soundManager = SoundManager.getInstance();

    try {
      // 1. Initial orb placement sound and visual
      soundManager?.playOrbPlace(playerId);
      const targetCoords = this.boardRenderer.getCellScreenCoords(target.row, target.col);
      this.explosionRenderer.playShockwave(targetCoords.x, targetCoords.y, 0xffffff, 25);

      // If no explosions triggered, simple placement update
      if (!explosionSteps || explosionSteps.length === 0) {
        this.boardRenderer.updateOrbs(board, players);
        await new Promise((resolve) => setTimeout(resolve, 120));
        return;
      }

      // 2. Cascading chain reaction playback
      const playerMap = new Map<number, Player>(players.map((p) => [p.id, p]));
      const totalSteps = explosionSteps.length;

      // Dynamic acceleration so long cascades never stall the game
      let travelDuration = 180;
      let breatherDuration = 120;
      const maxVisualSteps = 16; // Visual cap to prevent animation fatigue

      if (totalSteps > 15) {
        travelDuration = 60;
        breatherDuration = 30;
      } else if (totalSteps > 8) {
        travelDuration = 100;
        breatherDuration = 60;
      } else if (totalSteps > 4) {
        travelDuration = 140;
        breatherDuration = 90;
      }

      const stepsToAnimate = Math.min(totalSteps, maxVisualSteps);

      for (let s = 0; s < stepsToAnimate; s++) {
        const step = explosionSteps[s];

        // Trigger shockwaves at each exploding cell
        for (const cellCoord of step.explodingCells) {
          const coords = this.boardRenderer.getCellScreenCoords(cellCoord.row, cellCoord.col);
          const cell = board.getCell(cellCoord.row, cellCoord.col);
          const owner = cell?.ownerId ? playerMap.get(cell.ownerId) : null;
          const colorName = owner ? owner.colorName : 'red';
          const colorDef = PLAYER_COLORS[colorName];
          const colorRgb = colorDef ? colorDef.rgb : 0xffffff;

          this.explosionRenderer.playShockwave(coords.x, coords.y, colorRgb);
          this.boardRenderer.clearCellVisual(cellCoord.row, cellCoord.col);
        }

        soundManager?.playExplosion(Math.min(s + 1, 4));
        soundManager?.playChainStep(s + 1);

        // Animate all transfers simultaneously in this wave
        const transferPromises: Promise<void>[] = [];
        const orbRadius = this.boardRenderer.getLayout().cellSize * 0.14;

        for (const transfer of step.transfers) {
          const fromCoords = this.boardRenderer.getCellScreenCoords(transfer.from.row, transfer.from.col);
          const toCoords = this.boardRenderer.getCellScreenCoords(transfer.to.row, transfer.to.col);
          const explodingPlayer = playerMap.get(transfer.explodingPlayerId);
          const colorDef = explodingPlayer ? PLAYER_COLORS[explodingPlayer.colorName] : PLAYER_COLORS.red;
          const colorRgb = colorDef ? colorDef.rgb : 0xffffff;

          transferPromises.push(
            this.explosionRenderer.animateOrbTransfer(
              fromCoords.x,
              fromCoords.y,
              toCoords.x,
              toCoords.y,
              colorRgb,
              orbRadius,
              travelDuration
            )
          );
        }

        // Wait for current wave transfers (with per-wave ceiling)
        await Promise.race([
          Promise.all(transferPromises),
          new Promise((resolve) => setTimeout(resolve, travelDuration + 120))
        ]);

        // Inter-wave breather
        if (breatherDuration > 0) {
          await new Promise((resolve) => setTimeout(resolve, breatherDuration));
        }
      }
    } catch (err) {
      console.warn('[AnimationController] Error during chain animation:', err);
    } finally {
      // Ensure all active projectiles are cleared from screen
      this.explosionRenderer.clearAllProjectiles();
      // Synchronize visual board with authoritative engine state
      this.boardRenderer.updateOrbs(board, players);
      this.isLocked = false;
      this.boardRenderer.setInteractive(true);
    }
  }
}
