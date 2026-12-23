import { describe, it, expect } from 'vitest';
import { Board } from '../../src/core/Board';

describe('Board Core System', () => {
  it('initializes a 6x6 board with 36 cells', () => {
    const board = new Board(6, 6);
    expect(board.rows).toBe(6);
    expect(board.cols).toBe(6);
    expect(board.getAllCells().length).toBe(36);
  });

  it('correctly calculates critical mass for corner, edge and centre cells', () => {
    const board = new Board(6, 6);

    // Corners (4 total): critical mass must be 2
    const corners = [
      board.getCell(0, 0),
      board.getCell(0, 5),
      board.getCell(5, 0),
      board.getCell(5, 5)
    ];
    for (const corner of corners) {
      expect(corner).not.toBeNull();
      expect(corner!.positionType).toBe('corner');
      expect(corner!.criticalMass).toBe(2);
      expect(board.getOrthogonalNeighbours(corner!.row, corner!.col).length).toBe(2);
    }

    // Edges (e.g., 0,1; 0,2; 1,0; 5,2): critical mass must be 3
    const edgeCell = board.getCell(0, 3);
    expect(edgeCell).not.toBeNull();
    expect(edgeCell!.positionType).toBe('edge');
    expect(edgeCell!.criticalMass).toBe(3);
    expect(board.getOrthogonalNeighbours(0, 3).length).toBe(3);

    // Centre (e.g., 2,2; 3,3): critical mass must be 4
    const centreCell = board.getCell(2, 3);
    expect(centreCell).not.toBeNull();
    expect(centreCell!.positionType).toBe('centre');
    expect(centreCell!.criticalMass).toBe(4);
    expect(board.getOrthogonalNeighbours(2, 3).length).toBe(4);
  });

  it('strictly returns orthogonal neighbours only and NEVER diagonal neighbours', () => {
    const board = new Board(6, 6);
    const neighbours = board.getOrthogonalNeighbours(2, 2);
    expect(neighbours.length).toBe(4);

    const coords = neighbours.map((n) => `${n.row},${n.col}`);
    expect(coords).toContain('1,2'); // Up
    expect(coords).toContain('3,2'); // Down
    expect(coords).toContain('2,1'); // Left
    expect(coords).toContain('2,3'); // Right

    // Confirm diagonals are NOT present
    expect(coords).not.toContain('1,1');
    expect(coords).not.toContain('1,3');
    expect(coords).not.toContain('3,1');
    expect(coords).not.toContain('3,3');
  });

  it('clones state independently', () => {
    const board = new Board(6, 6);
    const cell = board.getCell(1, 1)!;
    cell.addOrb(1, 2);

    const clone = board.clone();
    expect(clone.getCell(1, 1)!.orbCount).toBe(2);
    expect(clone.getCell(1, 1)!.ownerId).toBe(1);

    // Modify original
    cell.addOrb(1, 1);
    expect(cell.orbCount).toBe(3);
    expect(clone.getCell(1, 1)!.orbCount).toBe(2);
  });
});

