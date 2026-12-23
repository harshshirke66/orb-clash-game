import { describe, it, expect } from 'vitest';
import { GameFactory } from '../../src/core/GameFactory';

describe('GameEngine Integration', () => {
  it('initializes a 2-player local game', () => {
    const engine = GameFactory.createLocalMultiplayerGame(2);
    expect(engine.getCurrentPlayer().id).toBe(1);
    expect(engine.getState().players.length).toBe(2);
    expect(engine.getState().isGameOver).toBe(false);
  });

  it('rejects invalid moves without advancing turn', () => {
    const engine = GameFactory.createLocalMultiplayerGame(2);
    const p1 = engine.getCurrentPlayer();

    // Out of bounds move
    const invalidResult = engine.makeMove(p1, { row: 10, col: 10 });
    expect(invalidResult.valid).toBe(false);
    expect(engine.getCurrentPlayer().id).toBe(1); // Still P1's turn!

    // Valid move for P1
    const validResult = engine.makeMove(p1, { row: 0, col: 0 });
    expect(validResult.valid).toBe(true);
    // Now it should be P2's turn
    expect(engine.getCurrentPlayer().id).toBe(2);

    // P2 tries to click P1's cell (0,0)
    const p2 = engine.getCurrentPlayer();
    const p2Invalid = engine.makeMove(p2, { row: 0, col: 0 });
    expect(p2Invalid.valid).toBe(false);
    expect(engine.getCurrentPlayer().id).toBe(2); // Still P2's turn!
  });

  it('simulates moves on cloned states without side effects on original game', () => {
    const engine = GameFactory.createLocalMultiplayerGame(2);
    const p1 = engine.getCurrentPlayer();

    const simulation = engine.simulateMove(p1, { row: 0, col: 0 });
    expect(simulation.result.valid).toBe(true);
    expect(simulation.simulatedState.board.getCell(0, 0)!.orbCount).toBe(1);

    // Original state must NOT be touched
    expect(engine.getState().board.getCell(0, 0)!.orbCount).toBe(0);
    expect(engine.getCurrentPlayer().id).toBe(1);
  });

  it('plays through to a decisive victory', () => {
    const engine = GameFactory.createLocalMultiplayerGame(2);

    // Round 1:
    // P1 places at (0,0) [corner, critical mass 2]
    engine.makeMove(engine.getCurrentPlayer(), { row: 0, col: 0 });
    expect(engine.getCurrentPlayer().id).toBe(2);

    // P2 places at (0,1) [edge, critical mass 3]
    engine.makeMove(engine.getCurrentPlayer(), { row: 0, col: 1 });
    expect(engine.getCurrentPlayer().id).toBe(1);

    // Round 2:
    // P1 places second orb at (0,0) -> triggers explosion!
    // Explodes to (0,1) [capturing P2's cell] and (1,0).
    const moveResult = engine.makeMove(engine.getCurrentPlayer(), { row: 0, col: 0 });

    expect(moveResult.explosionsTriggered).toBe(true);
    expect(moveResult.isGameOver).toBe(true);
    expect(moveResult.winnerId).toBe(1);
    expect(engine.getState().isGameOver).toBe(true);
    expect(engine.getState().winnerId).toBe(1);
  });
});

