import { describe, it, expect } from 'vitest';
import { Board } from '../../src/core/Board';
import { ExplosionResolver } from '../../src/systems/ExplosionResolver';

describe('ExplosionResolver Core System', () => {
  it('correctly resolves corner cell explosion (critical mass 2)', () => {
    const board = new Board(6, 6);
    const corner = board.getCell(0, 0)!;
    // Set 2 orbs for player 1
    corner.addOrb(1, 2);
    expect(corner.canExplode()).toBe(true);

    const result = ExplosionResolver.resolve(board);

    expect(result.stabilized).toBe(true);
    expect(result.totalExplosions).toBe(1);
    expect(result.steps.length).toBe(1);

    // Corner (0,0) lost 2 orbs
    expect(board.getCell(0, 0)!.orbCount).toBe(0);
    expect(board.getCell(0, 0)!.ownerId).toBeNull();

    // Neighbours (0,1) and (1,0) each received 1 orb owned by Player 1
    const n1 = board.getCell(0, 1)!;
    const n2 = board.getCell(1, 0)!;
    expect(n1.orbCount).toBe(1);
    expect(n1.ownerId).toBe(1);
    expect(n2.orbCount).toBe(1);
    expect(n2.ownerId).toBe(1);

    // Diagonal (1,1) received NOTHING
    expect(board.getCell(1, 1)!.orbCount).toBe(0);
  });

  it('correctly resolves edge cell explosion (critical mass 3)', () => {
    const board = new Board(6, 6);
    const edge = board.getCell(0, 2)!;
    edge.addOrb(2, 3);
    expect(edge.canExplode()).toBe(true);

    const result = ExplosionResolver.resolve(board);

    expect(result.stabilized).toBe(true);
    expect(result.totalExplosions).toBe(1);
    expect(edge.orbCount).toBe(0);

    // 3 orthogonal neighbours: (0,1), (0,3), (1,2)
    expect(board.getCell(0, 1)!.orbCount).toBe(1);
    expect(board.getCell(0, 1)!.ownerId).toBe(2);
    expect(board.getCell(0, 3)!.orbCount).toBe(1);
    expect(board.getCell(0, 3)!.ownerId).toBe(2);
    expect(board.getCell(1, 2)!.orbCount).toBe(1);
    expect(board.getCell(1, 2)!.ownerId).toBe(2);
  });

  it('correctly resolves centre cell explosion (critical mass 4)', () => {
    const board = new Board(6, 6);
    const centre = board.getCell(2, 2)!;
    centre.addOrb(1, 4);
    expect(centre.canExplode()).toBe(true);

    const result = ExplosionResolver.resolve(board);

    expect(result.stabilized).toBe(true);
    expect(result.totalExplosions).toBe(1);
    expect(centre.orbCount).toBe(0);

    // 4 orthogonal neighbours: (1,2), (3,2), (2,1), (2,3)
    const neighbours = [
      board.getCell(1, 2)!,
      board.getCell(3, 2)!,
      board.getCell(2, 1)!,
      board.getCell(2, 3)!
    ];
    for (const n of neighbours) {
      expect(n.orbCount).toBe(1);
      expect(n.ownerId).toBe(1);
    }
  });

  it('cascades into adjacent cells and captures opponent cells', () => {
    const board = new Board(6, 6);

    // Place 2 orbs owned by Player 2 on edge (0, 1) [critical mass 3]
    const edge = board.getCell(0, 1)!;
    edge.addOrb(2, 2);

    // Corner (0,0) [critical mass 2] gets 2 orbs owned by Player 1
    const corner = board.getCell(0, 0)!;
    corner.addOrb(1, 2);

    // When corner explodes:
    // Wave 1: (0,0) explodes -> sends 1 orb to (0,1) and 1 orb to (1,0).
    // Cell (0,1) now has 2 + 1 = 3 orbs, and its owner changes to Player 1!
    // Wave 2: (0,1) has 3 orbs -> explodes! Sends orbs to (0,0), (0,2), (1,1).
    const result = ExplosionResolver.resolve(board);

    expect(result.stabilized).toBe(true);
    expect(result.totalExplosions).toBe(2);
    expect(result.steps.length).toBe(2);
    expect(result.cellsCaptured).toBeGreaterThanOrEqual(1);

    // Corner (0,0) should have received 1 orb back from (0,1)'s explosion
    expect(board.getCell(0, 0)!.orbCount).toBe(1);
    expect(board.getCell(0, 0)!.ownerId).toBe(1);

    // Cell (0,1) exploded so it lost 3 orbs (now 0)
    expect(board.getCell(0, 1)!.orbCount).toBe(0);

    // Neighbours of (0,1) now have Player 1 orbs
    expect(board.getCell(0, 2)!.orbCount).toBe(1);
    expect(board.getCell(0, 2)!.ownerId).toBe(1);
    expect(board.getCell(1, 1)!.orbCount).toBe(1);
    expect(board.getCell(1, 1)!.ownerId).toBe(1);
  });

  it('respects safety iteration limits without throwing or crashing', () => {
    const board = new Board(6, 6);
    // Artificially trigger resolution with maxIterations = 2 on a chain
    board.getCell(0, 0)!.addOrb(1, 2);
    board.getCell(0, 1)!.addOrb(1, 2);
    board.getCell(0, 2)!.addOrb(1, 2);
    board.getCell(0, 3)!.addOrb(1, 2);

    const result = ExplosionResolver.resolve(board, 2);
    expect(result.iterationCount).toBe(2);
  });
});

