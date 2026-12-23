import { CellPositionType, CellSnapshot, PlayerId } from '../types/game';

export class Cell {
  public readonly row: number;
  public readonly col: number;
  public readonly criticalMass: number;
  public readonly positionType: CellPositionType;

  private _orbCount: number = 0;
  private _ownerId: PlayerId | null = null;

  constructor(row: number, col: number, maxRows: number = 6, maxCols: number = 6) {
    this.row = row;
    this.col = col;

    const isTopOrBottom = row === 0 || row === maxRows - 1;
    const isLeftOrRight = col === 0 || col === maxCols - 1;

    if (isTopOrBottom && isLeftOrRight) {
      this.positionType = 'corner';
      this.criticalMass = 2;
    } else if (isTopOrBottom || isLeftOrRight) {
      this.positionType = 'edge';
      this.criticalMass = 3;
    } else {
      this.positionType = 'centre';
      this.criticalMass = 4;
    }
  }

  public get orbCount(): number {
    return this._orbCount;
  }

  public get ownerId(): PlayerId | null {
    return this._ownerId;
  }

  public isEmpty(): boolean {
    return this._ownerId === null || this._orbCount === 0;
  }

  public isOwnedBy(playerId: PlayerId): boolean {
    return this._ownerId === playerId && this._orbCount > 0;
  }

  public isCritical(): boolean {
    return this._orbCount === this.criticalMass - 1;
  }

  public canExplode(): boolean {
    return this._orbCount >= this.criticalMass;
  }

  public addOrb(playerId: PlayerId, count: number = 1): void {
    if (count <= 0) return;
    this._orbCount += count;
    this._ownerId = playerId;
  }

  public removeOrbs(count: number): number {
    const removed = Math.min(this._orbCount, count);
    this._orbCount -= removed;
    if (this._orbCount === 0) {
      this._ownerId = null;
    }
    return removed;
  }

  public setOwner(playerId: PlayerId | null): void {
    this._ownerId = playerId;
    if (playerId === null) {
      this._orbCount = 0;
    }
  }

  public setOrbCount(count: number, playerId: PlayerId | null): void {
    this._orbCount = Math.max(0, count);
    this._ownerId = this._orbCount > 0 ? playerId : null;
  }

  public reset(): void {
    this._orbCount = 0;
    this._ownerId = null;
  }

  public clone(): Cell {
    const copy = new Cell(this.row, this.col);
    copy.setOrbCount(this._orbCount, this._ownerId);
    return copy;
  }

  public toSnapshot(): CellSnapshot {
    return {
      row: this.row,
      col: this.col,
      orbCount: this._orbCount,
      ownerId: this._ownerId,
      criticalMass: this.criticalMass
    };
  }
}

