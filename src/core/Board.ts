import { Cell } from './Cell';
import { CellCoord, CellSnapshot, PlayerId } from '../types/game';
import { GAME_CONFIG } from '../config/gameConfig';

export class Board {
  public readonly rows: number;
  public readonly cols: number;
  private readonly grid: Cell[][];

  constructor(rows: number = GAME_CONFIG.BOARD_ROWS, cols: number = GAME_CONFIG.BOARD_COLS) {
    this.rows = rows;
    this.cols = cols;
    this.grid = [];

    for (let r = 0; r < rows; r++) {
      const rowList: Cell[] = [];
      for (let c = 0; c < cols; c++) {
        rowList.push(new Cell(r, c, rows, cols));
      }
      this.grid.push(rowList);
    }
  }

  public isValidCoord(row: number, col: number): boolean {
    return row >= 0 && row < this.rows && col >= 0 && col < this.cols;
  }

  public getCell(row: number, col: number): Cell | null {
    if (!this.isValidCoord(row, col)) {
      return null;
    }
    return this.grid[row][col];
  }

  /**
   * Returns orthogonal neighbours (Up, Down, Left, Right).
   * Diagonal neighbours are strictly NEVER included.
   */
  public getOrthogonalNeighbours(row: number, col: number): Cell[] {
    const neighbours: Cell[] = [];
    const deltas = [
      { r: -1, c: 0 }, // Up
      { r: 1, c: 0 },  // Down
      { r: 0, c: -1 }, // Left
      { r: 0, c: 1 }   // Right
    ];

    for (const delta of deltas) {
      const nr = row + delta.r;
      const nc = col + delta.c;
      const neighbour = this.getCell(nr, nc);
      if (neighbour) {
        neighbours.push(neighbour);
      }
    }

    return neighbours;
  }

  public getOrthogonalCoords(row: number, col: number): CellCoord[] {
    return this.getOrthogonalNeighbours(row, col).map((cell) => ({
      row: cell.row,
      col: cell.col
    }));
  }

  public getAllCells(): Cell[] {
    const cells: Cell[] = [];
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        cells.push(this.grid[r][c]);
      }
    }
    return cells;
  }

  public getCellsOwnedBy(playerId: PlayerId): Cell[] {
    return this.getAllCells().filter((cell) => cell.isOwnedBy(playerId));
  }

  public getPlayerCellCount(playerId: PlayerId): number {
    return this.getCellsOwnedBy(playerId).length;
  }

  public getPlayerOrbCount(playerId: PlayerId): number {
    return this.getCellsOwnedBy(playerId).reduce((sum, cell) => sum + cell.orbCount, 0);
  }

  public getCriticalCells(): Cell[] {
    return this.getAllCells().filter((cell) => cell.isCritical());
  }

  public getCellsReadyToExplode(): Cell[] {
    return this.getAllCells().filter((cell) => cell.canExplode());
  }

  public isStable(): boolean {
    return this.getCellsReadyToExplode().length === 0;
  }

  public reset(): void {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        this.grid[r][c].reset();
      }
    }
  }

  public clone(): Board {
    const cloned = new Board(this.rows, this.cols);
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const sourceCell = this.grid[r][c];
        const targetCell = cloned.getCell(r, c)!;
        targetCell.setOrbCount(sourceCell.orbCount, sourceCell.ownerId);
      }
    }
    return cloned;
  }

  public toSnapshot(): CellSnapshot[][] {
    const snapshot: CellSnapshot[][] = [];
    for (let r = 0; r < this.rows; r++) {
      const rowList: CellSnapshot[] = [];
      for (let c = 0; c < this.cols; c++) {
        rowList.push(this.grid[r][c].toSnapshot());
      }
      snapshot.push(rowList);
    }
    return snapshot;
  }
}

