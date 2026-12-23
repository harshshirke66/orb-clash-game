import { describe, it, expect } from 'vitest';
import { Board } from '../../src/core/Board';
import { Player } from '../../src/core/Player';
import { MoveValidator } from '../../src/systems/MoveValidator';

describe('MoveValidator System', () => {
  it('allows placing on an empty cell', () => {
    const board = new Board(6, 6);
    const player = new Player({ id: 1, name: 'P1', colorName: 'red', isAI: false });

    const result = MoveValidator.validate(board, player, { row: 0, col: 0 });
    expect(result.isValid).toBe(true);
  });

  it('allows placing on a cell already owned by the player', () => {
    const board = new Board(6, 6);
    const player = new Player({ id: 1, name: 'P1', colorName: 'red', isAI: false });

    const cell = board.getCell(2, 2)!;
    cell.addOrb(1, 1);

    const result = MoveValidator.validate(board, player, { row: 2, col: 2 });
    expect(result.isValid).toBe(true);
  });

  it('rejects placing on an opponent cell', () => {
    const board = new Board(6, 6);
    const player1 = new Player({ id: 1, name: 'P1', colorName: 'red', isAI: false });
    const player2 = new Player({ id: 2, name: 'P2', colorName: 'blue', isAI: false });

    const cell = board.getCell(2, 2)!;
    cell.addOrb(player2.id, 1);

    const result = MoveValidator.validate(board, player1, { row: 2, col: 2 });
    expect(result.isValid).toBe(false);
    expect(result.reason).toContain('owned by Player 2');
  });

  it('rejects out of bounds coordinates', () => {
    const board = new Board(6, 6);
    const player = new Player({ id: 1, name: 'P1', colorName: 'red', isAI: false });

    expect(MoveValidator.validate(board, player, { row: -1, col: 0 }).isValid).toBe(false);
    expect(MoveValidator.validate(board, player, { row: 0, col: 6 }).isValid).toBe(false);
    expect(MoveValidator.validate(board, player, { row: 6, col: 2 }).isValid).toBe(false);
  });

  it('rejects moves if player is eliminated or game is over', () => {
    const board = new Board(6, 6);
    const player = new Player({ id: 1, name: 'P1', colorName: 'red', isAI: false });
    player.eliminate();

    expect(MoveValidator.validate(board, player, { row: 0, col: 0 }).isValid).toBe(false);

    const player2 = new Player({ id: 2, name: 'P2', colorName: 'blue', isAI: false });
    expect(MoveValidator.validate(board, player2, { row: 0, col: 0 }, true).isValid).toBe(false);
  });
});

