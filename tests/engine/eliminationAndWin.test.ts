import { describe, it, expect } from 'vitest';
import { Board } from '../../src/core/Board';
import { Player } from '../../src/core/Player';
import { EliminationSystem } from '../../src/systems/EliminationSystem';
import { WinConditionSystem } from '../../src/systems/WinConditionSystem';

describe('Elimination & Win Conditions', () => {
  it('does NOT eliminate a player before they have taken their first turn (first-turn protection)', () => {
    const board = new Board(6, 6);
    const p1 = new Player({ id: 1, name: 'P1', colorName: 'red', isAI: false });
    const p2 = new Player({ id: 2, name: 'P2', colorName: 'blue', isAI: false });

    // P1 plays
    p1.markPlayed();
    board.getCell(0, 0)!.addOrb(1, 1);

    // P2 has NOT played yet (hasPlayed is false, 0 cells owned)
    const eliminated = EliminationSystem.checkEliminations(board, [p1, p2]);
    expect(eliminated).toEqual([]);
    expect(p2.isEliminated).toBe(false);

    const winResult = WinConditionSystem.checkWinner([p1, p2]);
    expect(winResult.isGameOver).toBe(false);
  });

  it('eliminates a player if they have played and own zero cells', () => {
    const board = new Board(6, 6);
    const p1 = new Player({ id: 1, name: 'P1', colorName: 'red', isAI: false });
    const p2 = new Player({ id: 2, name: 'P2', colorName: 'blue', isAI: false });

    p1.markPlayed();
    p2.markPlayed();

    // P1 owns cell (0,0), P2 owns no cells
    board.getCell(0, 0)!.addOrb(1, 1);

    const eliminated = EliminationSystem.checkEliminations(board, [p1, p2]);
    expect(eliminated).toContain(2);
    expect(p2.isEliminated).toBe(true);

    const winResult = WinConditionSystem.checkWinner([p1, p2]);
    expect(winResult.isGameOver).toBe(true);
    expect(winResult.winnerId).toBe(1);
    expect(winResult.winner?.name).toBe('P1');
  });

  it('handles 3-player sequential elimination', () => {
    const board = new Board(6, 6);
    const p1 = new Player({ id: 1, name: 'P1', colorName: 'red', isAI: false });
    const p2 = new Player({ id: 2, name: 'P2', colorName: 'blue', isAI: false });
    const p3 = new Player({ id: 3, name: 'P3', colorName: 'green', isAI: false });

    p1.markPlayed();
    p2.markPlayed();
    p3.markPlayed();

    // P1 and P3 own cells, P2 lost all cells
    board.getCell(0, 0)!.addOrb(1, 1);
    board.getCell(5, 5)!.addOrb(3, 1);

    const eliminated1 = EliminationSystem.checkEliminations(board, [p1, p2, p3]);
    expect(eliminated1).toEqual([2]);
    expect(p2.isEliminated).toBe(true);

    // Game is NOT over because 2 players (P1, P3) remain
    let winResult = WinConditionSystem.checkWinner([p1, p2, p3]);
    expect(winResult.isGameOver).toBe(false);

    // Later P3 loses cells
    board.getCell(5, 5)!.reset();
    board.getCell(5, 5)!.addOrb(1, 1);

    const eliminated2 = EliminationSystem.checkEliminations(board, [p1, p2, p3]);
    expect(eliminated2).toEqual([3]);
    expect(p3.isEliminated).toBe(true);

    // Now P1 is the sole survivor
    winResult = WinConditionSystem.checkWinner([p1, p2, p3]);
    expect(winResult.isGameOver).toBe(true);
    expect(winResult.winnerId).toBe(1);
  });

  it('correctly declares AI victory when AI eliminates human player through chain reaction', () => {
    const board = new Board(6, 6);
    const human = new Player({ id: 1, name: 'Player 1 (You)', colorName: 'red', isAI: false });
    const ai = new Player({ id: 2, name: 'AI 1 (MEDIUM)', colorName: 'blue', isAI: true });

    human.markPlayed();
    ai.markPlayed();

    // Human had a cell at (0, 5)
    board.getCell(0, 5)!.setOrbCount(1, human.id);

    // AI captures human cell (0, 5) in chain reaction
    board.getCell(0, 5)!.reset();
    board.getCell(0, 5)!.setOrbCount(2, ai.id);

    // Human now owns 0 cells
    const eliminated = EliminationSystem.checkEliminations(board, [human, ai]);
    expect(eliminated).toContain(1);
    expect(human.isEliminated).toBe(true);
    expect(ai.isEliminated).toBe(false);

    const winResult = WinConditionSystem.checkWinner([human, ai]);
    expect(winResult.isGameOver).toBe(true);
    expect(winResult.winnerId).toBe(2);
    expect(winResult.winner?.name).toBe('AI 1 (MEDIUM)');
  });
});

