import { describe, it, expect } from 'vitest';
import { Player } from '../../src/core/Player';
import { TurnManager } from '../../src/core/TurnManager';

describe('TurnManager System', () => {
  it('alternates turns between active players', () => {
    const p1 = new Player({ id: 1, name: 'P1', colorName: 'red', isAI: false });
    const p2 = new Player({ id: 2, name: 'P2', colorName: 'blue', isAI: false });
    const p3 = new Player({ id: 3, name: 'P3', colorName: 'green', isAI: false });

    const manager = new TurnManager([p1, p2, p3]);
    expect(manager.getCurrentPlayer().id).toBe(1);

    expect(manager.advanceTurn().id).toBe(2);
    expect(manager.getCurrentPlayer().id).toBe(2);

    expect(manager.advanceTurn().id).toBe(3);
    expect(manager.getCurrentPlayer().id).toBe(3);

    expect(manager.advanceTurn().id).toBe(1);
    expect(manager.getCurrentPlayer().id).toBe(1);
  });

  it('automatically skips eliminated players', () => {
    const p1 = new Player({ id: 1, name: 'P1', colorName: 'red', isAI: false });
    const p2 = new Player({ id: 2, name: 'P2', colorName: 'blue', isAI: false });
    const p3 = new Player({ id: 3, name: 'P3', colorName: 'green', isAI: false });

    const manager = new TurnManager([p1, p2, p3]);
    expect(manager.getCurrentPlayer().id).toBe(1);

    // Eliminate Player 2
    p2.eliminate();

    // From P1, advancing must skip P2 and land directly on P3
    expect(manager.advanceTurn().id).toBe(3);
    expect(manager.getCurrentPlayer().id).toBe(3);

    // From P3, advancing must land on P1
    expect(manager.advanceTurn().id).toBe(1);
  });
});

