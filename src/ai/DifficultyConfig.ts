import { AIDifficulty } from '../types/game';

export interface AIProfile {
  difficulty: AIDifficulty;
  thinkDelayMs: number;
  randomnessFactor: number;
  weights: {
    immediateWin: number;
    cellsCaptured: number;
    chainExplosions: number;
    criticalMassAdvantage: number;
    cornerControl: number;
    edgeControl: number;
    centreControl: number;
    threatRisk: number;
    opponentElimination: number;
  };
}

export const AI_PROFILES: Record<AIDifficulty, AIProfile> = {
  easy: {
    difficulty: 'easy',
    thinkDelayMs: 400,
    randomnessFactor: 1.0,
    weights: {
      immediateWin: 1000,
      cellsCaptured: 1,
      chainExplosions: 1,
      criticalMassAdvantage: 1,
      cornerControl: 1,
      edgeControl: 1,
      centreControl: 1,
      threatRisk: 0,
      opponentElimination: 10
    }
  },
  medium: {
    difficulty: 'medium',
    thinkDelayMs: 450,
    randomnessFactor: 0.15,
    weights: {
      immediateWin: 10000,
      cellsCaptured: 20,
      chainExplosions: 12,
      criticalMassAdvantage: 10,
      cornerControl: 8,
      edgeControl: 5,
      centreControl: 2,
      threatRisk: 8,
      opponentElimination: 100
    }
  },
  hard: {
    difficulty: 'hard',
    thinkDelayMs: 500,
    randomnessFactor: 0.0,
    weights: {
      immediateWin: 100000,
      cellsCaptured: 45,
      chainExplosions: 30,
      criticalMassAdvantage: 25,
      cornerControl: 18,
      edgeControl: 10,
      centreControl: 4,
      threatRisk: 35,
      opponentElimination: 500
    }
  }
};

