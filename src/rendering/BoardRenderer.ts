import Phaser from 'phaser';
import { Board } from '../core/Board';
import { Player } from '../core/Player';
import { OrbRenderer } from './OrbRenderer';
import { GAME_CONFIG } from '../config/gameConfig';
import { PLAYER_COLORS } from '../config/playerConfig';

export interface BoardLayout {
  startX: number;
  startY: number;
  boardSize: number;
  cellSize: number;
}

export class BoardRenderer {
  private scene: Phaser.Scene;
  private orbRenderer: OrbRenderer;
  private boardContainer: Phaser.GameObjects.Container;
  private cellContainers: Map<string, Phaser.GameObjects.Container> = new Map();
  private cellHitboxes: Map<string, Phaser.GameObjects.Zone> = new Map();
  private layout: BoardLayout = { startX: 0, startY: 0, boardSize: 0, cellSize: 0 };
  private onCellClickCallback?: (row: number, col: number) => void;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.orbRenderer = new OrbRenderer(scene);
    this.boardContainer = this.scene.add.container(0, 0);
  }

  public setOnCellClick(callback: (row: number, col: number) => void): void {
    this.onCellClickCallback = callback;
  }

  public getLayout(): BoardLayout {
    return this.layout;
  }

  public getCellScreenCoords(row: number, col: number): { x: number; y: number } {
    return {
      x: this.layout.startX + col * this.layout.cellSize + this.layout.cellSize / 2,
      y: this.layout.startY + row * this.layout.cellSize + this.layout.cellSize / 2
    };
  }

  public calculateLayout(width: number, height: number): BoardLayout {
    const isLandscape = width > height * 1.05;

    if (isLandscape) {
      // Landscape (Laptop / Desktop / Tablet Landscape)
      const sidebarWidth = Math.min(320, Math.max(260, Math.floor(width * 0.30)));
      const availableWidth = width - sidebarWidth - 40;
      const availableHeight = height - 40;
      const boardSize = Math.floor(Math.min(availableWidth, availableHeight));
      const cellSize = Math.floor(boardSize / GAME_CONFIG.BOARD_COLS);

      // Centered in the area to the right of the sidebar
      const startX = Math.floor(sidebarWidth + (availableWidth - boardSize) / 2 + 20);
      const startY = Math.floor((height - boardSize) / 2);

      this.layout = { startX, startY, boardSize, cellSize };
    } else {
      // Portrait (Mobile / Tablet Portrait)
      const topHudHeight = 154; // Comfortably below the 146px top HUD
      const bottomMargin = 16;
      const padding = 12;
      const availableHeight = Math.max(200, height - topHudHeight - bottomMargin);
      const maxBoardWidth = width - padding * 2;
      const boardSize = Math.floor(Math.min(maxBoardWidth, availableHeight));
      const cellSize = Math.floor(boardSize / GAME_CONFIG.BOARD_COLS);

      const startX = Math.floor((width - boardSize) / 2);
      const startY = topHudHeight + Math.floor((availableHeight - boardSize) / 2);

      this.layout = { startX, startY, boardSize, cellSize };
    }

    return this.layout;
  }

  public renderBoard(board: Board, players: Player[]): void {
    // Explicitly destroy all previous interactive zones to prevent memory leaks and orphaned hitboxes
    for (const zone of this.cellHitboxes.values()) {
      try {
        zone.removeAllListeners();
        zone.destroy();
      } catch (_) {}
    }
    this.cellHitboxes.clear();

    this.boardContainer.removeAll(true);
    this.cellContainers.clear();

    const { startX, startY, boardSize, cellSize } = this.layout;

    // Background plate
    const bgPlate = this.scene.add.graphics();
    // Shadow
    bgPlate.fillStyle(0x000000, 0.5);
    bgPlate.fillRoundedRect(startX + 4, startY + 6, boardSize, boardSize, 18);
    // Main plate
    bgPlate.fillStyle(GAME_CONFIG.RENDER.COLORS.BOARD_BG, 0.95);
    bgPlate.fillRoundedRect(startX, startY, boardSize, boardSize, 18);
    // Outer border
    bgPlate.lineStyle(2, GAME_CONFIG.RENDER.COLORS.GRID_LINE, 1.0);
    bgPlate.strokeRoundedRect(startX, startY, boardSize, boardSize, 18);
    this.boardContainer.add(bgPlate);

    // Draw individual cells
    for (let r = 0; r < board.rows; r++) {
      for (let c = 0; c < board.cols; c++) {
        const cellX = startX + c * cellSize;
        const cellY = startY + r * cellSize;
        const cellCenter = { x: cellX + cellSize / 2, y: cellY + cellSize / 2 };
        const key = `${r},${c}`;

        // Cell background graphic
        const cellGfx = this.scene.add.graphics();
        cellGfx.fillStyle(GAME_CONFIG.RENDER.COLORS.CELL_BG, 0.85);
        cellGfx.fillRoundedRect(cellX + 2, cellY + 2, cellSize - 4, cellSize - 4, 10);
        cellGfx.lineStyle(1, GAME_CONFIG.RENDER.COLORS.GRID_LINE, 0.6);
        cellGfx.strokeRoundedRect(cellX + 2, cellY + 2, cellSize - 4, cellSize - 4, 10);
        this.boardContainer.add(cellGfx);

        // Dynamic container for orbs in this cell
        const orbContainer = this.scene.add.container(0, 0);
        this.boardContainer.add(orbContainer);
        this.cellContainers.set(key, orbContainer);

        // Interactive touch/click zone
        const zone = this.scene.add.zone(cellCenter.x, cellCenter.y, cellSize - 2, cellSize - 2);
        zone.setDepth(100);
        zone.setInteractive({ useHandCursor: true });

        zone.on('pointerdown', () => {
          if (this.onCellClickCallback) {
            this.onCellClickCallback(r, c);
          }
        });

        zone.on('pointerover', () => {
          cellGfx.clear();
          cellGfx.fillStyle(GAME_CONFIG.RENDER.COLORS.CELL_HOVER, 0.95);
          cellGfx.fillRoundedRect(cellX + 2, cellY + 2, cellSize - 4, cellSize - 4, 10);
          cellGfx.lineStyle(1.5, 0x00d2ff, 0.5);
          cellGfx.strokeRoundedRect(cellX + 2, cellY + 2, cellSize - 4, cellSize - 4, 10);
        });

        zone.on('pointerout', () => {
          cellGfx.clear();
          cellGfx.fillStyle(GAME_CONFIG.RENDER.COLORS.CELL_BG, 0.85);
          cellGfx.fillRoundedRect(cellX + 2, cellY + 2, cellSize - 4, cellSize - 4, 10);
          cellGfx.lineStyle(1, GAME_CONFIG.RENDER.COLORS.GRID_LINE, 0.6);
          cellGfx.strokeRoundedRect(cellX + 2, cellY + 2, cellSize - 4, cellSize - 4, 10);
        });

        this.cellHitboxes.set(key, zone);
      }
    }

    this.updateOrbs(board, players);
  }

  public updateOrbs(board: Board, players: Player[]): void {
    const playerMap = new Map<number, Player>(players.map((p) => [p.id, p]));

    for (let r = 0; r < board.rows; r++) {
      for (let c = 0; c < board.cols; c++) {
        const key = `${r},${c}`;
        const container = this.cellContainers.get(key);
        if (!container) continue;

        container.removeAll(true);

        const cell = board.getCell(r, c);
        if (!cell || cell.isEmpty() || cell.ownerId === null) {
          continue;
        }

        const player = playerMap.get(cell.ownerId);
        const colorName = player ? player.colorName : null;
        const coords = this.getCellScreenCoords(r, c);

        const orbSubContainer = this.orbRenderer.createOrbContainer({
          orbCount: cell.orbCount,
          colorName,
          isCritical: cell.isCritical(),
          cellSize: this.layout.cellSize,
          centerX: coords.x,
          centerY: coords.y
        });

        // If cell is critical, add subtle glowing outer pulse border
        if (cell.isCritical() && colorName) {
          const colorDef = PLAYER_COLORS[colorName];
          const borderGfx = this.scene.add.graphics();
          borderGfx.lineStyle(2, colorDef ? colorDef.rgb : 0xffffff, 0.8);
          borderGfx.strokeRoundedRect(
            coords.x - this.layout.cellSize / 2 + 3,
            coords.y - this.layout.cellSize / 2 + 3,
            this.layout.cellSize - 6,
            this.layout.cellSize - 6,
            8
          );
          container.add(borderGfx);
        }

        container.add(orbSubContainer);
      }
    }
  }

  public clearCellVisual(row: number, col: number): void {
    const key = `${row},${col}`;
    const container = this.cellContainers.get(key);
    if (container) {
      container.removeAll(true);
    }
  }

  public shakeCell(row: number, col: number): void {
    const key = `${row},${col}`;
    const container = this.cellContainers.get(key);
    if (!container) return;

    const originalX = container.x;
    this.scene.tweens.add({
      targets: container,
      x: originalX + 5,
      duration: 35,
      yoyo: true,
      repeat: 3,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        container.x = originalX;
      }
    });
  }

  public setInteractive(_enabled: boolean): void {
    // Intentionally no-op: logical move locking is managed cleanly by GameScene.isProcessingMove.
    // Preserves native hit areas and prevents Phaser input reconstruction bugs.
  }

  public destroy(): void {
    for (const zone of this.cellHitboxes.values()) {
      try {
        zone.removeAllListeners();
        zone.destroy();
      } catch (_) {}
    }
    this.cellHitboxes.clear();
    this.boardContainer.destroy();
    this.cellContainers.clear();
  }
}

