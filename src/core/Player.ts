import { AIDifficulty, PlayerColorName, PlayerConfig, PlayerId, PlayerState } from '../types/game';
import { PLAYER_COLORS } from '../config/playerConfig';

export class Player {
  public readonly id: PlayerId;
  public name: string;
  public readonly colorName: PlayerColorName;
  public readonly colorHex: string;
  public readonly colorRgb: number;
  public readonly isAI: boolean;
  public readonly aiDifficulty?: AIDifficulty;

  private _hasPlayed: boolean = false;
  private _isEliminated: boolean = false;
  private _score: number = 0;

  constructor(config: PlayerConfig) {
    this.id = config.id;
    this.name = config.name;
    this.colorName = config.colorName;
    const colorDef = PLAYER_COLORS[config.colorName];
    this.colorHex = colorDef ? colorDef.hex : '#FFFFFF';
    this.colorRgb = colorDef ? colorDef.rgb : 0xffffff;
    this.isAI = config.isAI;
    this.aiDifficulty = config.aiDifficulty;
  }

  public get hasPlayed(): boolean {
    return this._hasPlayed;
  }

  public get isEliminated(): boolean {
    return this._isEliminated;
  }

  public get score(): number {
    return this._score;
  }

  public markPlayed(): void {
    this._hasPlayed = true;
  }

  public eliminate(): void {
    this._isEliminated = true;
  }

  public reset(): void {
    this._hasPlayed = false;
    this._isEliminated = false;
    this._score = 0;
  }

  public addScore(delta: number): void {
    this._score += delta;
  }

  public clone(): Player {
    const copy = new Player({
      id: this.id,
      name: this.name,
      colorName: this.colorName,
      isAI: this.isAI,
      aiDifficulty: this.aiDifficulty
    });
    if (this._hasPlayed) copy.markPlayed();
    if (this._isEliminated) copy.eliminate();
    copy._score = this._score;
    return copy;
  }

  public toState(): PlayerState {
    return {
      id: this.id,
      name: this.name,
      colorName: this.colorName,
      colorHex: this.colorHex,
      colorRgb: this.colorRgb,
      isAI: this.isAI,
      aiDifficulty: this.aiDifficulty,
      hasPlayed: this._hasPlayed,
      isEliminated: this._isEliminated,
      score: this._score
    };
  }
}

