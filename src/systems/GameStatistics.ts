import { GameStats, PlayerId } from '../types/game';

export class GameStatistics {
  private stats: GameStats;

  constructor(playerIds: PlayerId[]) {
    this.stats = {
      totalMoves: 0,
      totalExplosions: 0,
      maxChainReaction: 0,
      playerMoves: {},
      playerExplosions: {},
      playerCellsCaptured: {},
      startTime: Date.now(),
      durationSeconds: 0,
      winnerId: null
    };

    for (const id of playerIds) {
      this.stats.playerMoves[id] = 0;
      this.stats.playerExplosions[id] = 0;
      this.stats.playerCellsCaptured[id] = 0;
    }
  }

  public recordMove(
    playerId: PlayerId,
    explosionCount: number,
    chainLength: number,
    cellsCaptured: number
  ): void {
    this.stats.totalMoves++;
    this.stats.totalExplosions += explosionCount;

    if (chainLength > this.stats.maxChainReaction) {
      this.stats.maxChainReaction = chainLength;
    }

    this.stats.playerMoves[playerId] = (this.stats.playerMoves[playerId] || 0) + 1;
    this.stats.playerExplosions[playerId] = (this.stats.playerExplosions[playerId] || 0) + explosionCount;
    this.stats.playerCellsCaptured[playerId] = (this.stats.playerCellsCaptured[playerId] || 0) + cellsCaptured;
  }

  public finishGame(winnerId: PlayerId | null): GameStats {
    this.stats.endTime = Date.now();
    this.stats.durationSeconds = Math.max(1, Math.round((this.stats.endTime - this.stats.startTime) / 1000));
    this.stats.winnerId = winnerId;
    return this.getSnapshot();
  }

  public getSnapshot(): GameStats {
    const currentDuration = this.stats.endTime
      ? this.stats.durationSeconds
      : Math.max(1, Math.round((Date.now() - this.stats.startTime) / 1000));

    return {
      ...this.stats,
      durationSeconds: currentDuration,
      playerMoves: { ...this.stats.playerMoves },
      playerExplosions: { ...this.stats.playerExplosions },
      playerCellsCaptured: { ...this.stats.playerCellsCaptured }
    };
  }

  public reset(playerIds: PlayerId[]): void {
    this.stats = {
      totalMoves: 0,
      totalExplosions: 0,
      maxChainReaction: 0,
      playerMoves: {},
      playerExplosions: {},
      playerCellsCaptured: {},
      startTime: Date.now(),
      durationSeconds: 0,
      winnerId: null
    };

    for (const id of playerIds) {
      this.stats.playerMoves[id] = 0;
      this.stats.playerExplosions[id] = 0;
      this.stats.playerCellsCaptured[id] = 0;
    }
  }
}

