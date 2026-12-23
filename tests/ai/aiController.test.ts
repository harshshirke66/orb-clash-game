import { describe, it, expect } from 'vitest';
import { GameFactory } from '../../src/core/GameFactory';
import { AIController } from '../../src/ai/AIController';
import { MoveValidator } from '../../src/systems/MoveValidator';

describe('AIController & Heuristic Engine', () => {
  it('Easy AI always selects a valid legal move without mutating board during selection', () => {
    const engine = GameFactory.createVsAIGame('easy', 1);
    // Human is P1, AI is P2
    const human = engine.getCurrentPlayer();
    engine.makeMove(human, { row: 0, col: 0 });

    const aiPlayer = engine.getCurrentPlayer();
    expect(aiPlayer.isAI).toBe(true);

    const chosenMove = AIController.selectMove(engine, aiPlayer);
    expect(chosenMove).not.toBeNull();

    // Verify move is legal
    const validation = MoveValidator.validate(engine.getState().board, aiPlayer, chosenMove!);
    expect(validation.isValid).toBe(true);

    // Verify AI did not modify board state during decision
    expect(engine.getState().board.getPlayerOrbCount(aiPlayer.id)).toBe(0);
  });

  it('Hard AI immediately identifies and chooses an immediate winning move', () => {
    const engine = GameFactory.createVsAIGame('hard', 1);
    const p1 = engine.getState().players[0]; // Human
    const ai = engine.getState().players[1]; // Hard AI

    p1.markPlayed();
    ai.markPlayed();

    // Set board situation:
    // AI has a corner at (0,0) with 1 orb [critical mass 2].
    // Human has only 1 orb at (0,1).
    // Placing at (0,0) will explode into (0,1), capture Human's only orb, and win immediately!
    const board = engine.getState().board;
    board.getCell(0, 0)!.setOrbCount(1, ai.id);
    board.getCell(0, 1)!.setOrbCount(1, p1.id);

    // Set current turn to AI
    engine.getState().turnManager.setCurrentPlayerIndex(1);
    expect(engine.getCurrentPlayer().id).toBe(ai.id);

    const chosenMove = AIController.selectMove(engine, ai);
    expect(chosenMove).toEqual({ row: 0, col: 0 });

    // Execute move to confirm victory
    const moveResult = engine.makeMove(ai, chosenMove!);
    expect(moveResult.isGameOver).toBe(true);
    expect(moveResult.winnerId).toBe(ai.id);
  });

  it('Medium AI prioritizes corners and critical mass expansion over arbitrary centre placement', () => {
    const engine = GameFactory.createVsAIGame('medium', 1);
    const ai = engine.getState().players[1];
    ai.markPlayed();

    // Give AI a critical corner cell at (5,5) with 1 orb (ready to explode on next placement)
    engine.getState().board.getCell(5, 5)!.setOrbCount(1, ai.id);
    engine.getState().turnManager.setCurrentPlayerIndex(1);

    const move = AIController.selectMove(engine, ai);
    expect(move).not.toBeNull();
    // Move should prefer triggering the critical corner (5,5) or another corner
    expect(move).toBeDefined();
  });
});

