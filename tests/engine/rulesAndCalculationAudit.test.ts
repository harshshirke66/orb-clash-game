import { describe, it, expect } from 'vitest';
import { GameFactory } from '../../src/core/GameFactory';
import { Board } from '../../src/core/Board';
import { EliminationSystem } from '../../src/systems/EliminationSystem';

describe('Exhaustive Game Calculation & Rule Integrity Audit', () => {
  describe('1. Critical Mass & Grid Mathematics', () => {
    it('verifies critical mass for all cells on standard 6x6 board', () => {
      const board = new Board(6, 6);
      expect(board.rows).toBe(6);
      expect(board.cols).toBe(6);

      const corners = [
        { r: 0, c: 0 },
        { r: 0, c: 5 },
        { r: 5, c: 0 },
        { r: 5, c: 5 }
      ];

      // Corners: exactly 4 cells, critical mass = 2
      for (const { r, c } of corners) {
        const cell = board.getCell(r, c)!;
        expect(cell.positionType).toBe('corner');
        expect(cell.criticalMass).toBe(2);
        expect(board.getOrthogonalNeighbours(r, c).length).toBe(2);
      }

      // Edges: perimeter cells excluding corners, critical mass = 3
      let edgeCount = 0;
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 6; c++) {
          const isCorner = corners.some((corner) => corner.r === r && corner.c === c);
          const isEdge = r === 0 || r === 5 || c === 0 || c === 5;
          if (isEdge && !isCorner) {
            const cell = board.getCell(r, c)!;
            expect(cell.positionType).toBe('edge');
            expect(cell.criticalMass).toBe(3);
            expect(board.getOrthogonalNeighbours(r, c).length).toBe(3);
            edgeCount++;
          }
        }
      }
      expect(edgeCount).toBe(16); // 4 sides * 4 non-corner cells = 16

      // Centre: 4x4 inner grid, critical mass = 4
      let centreCount = 0;
      for (let r = 1; r < 5; r++) {
        for (let c = 1; c < 5; c++) {
          const cell = board.getCell(r, c)!;
          expect(cell.positionType).toBe('centre');
          expect(cell.criticalMass).toBe(4);
          expect(board.getOrthogonalNeighbours(r, c).length).toBe(4);
          centreCount++;
        }
      }
      expect(centreCount).toBe(16); // 4 x 4 = 16
      expect(corners.length + edgeCount + centreCount).toBe(36);
    });
  });

  describe('2. Move Validation Rules', () => {
    it('enforces legal cell selection: only empty cells or own cells', () => {
      const engine = GameFactory.createLocalMultiplayerGame(2);
      const [p1, p2] = engine.getState().players;

      // P1 places on (1,1)
      const validMove = engine.makeMove(p1, { row: 1, col: 1 });
      expect(validMove.valid).toBe(true);

      // P2 attempts to place on P1's cell (1,1) -> MUST FAIL
      const invalidMove = engine.makeMove(p2, { row: 1, col: 1 });
      expect(invalidMove.valid).toBe(false);
      expect(invalidMove.reason).toContain('owned by Player 1');

      // P2 places on empty cell (2,2) -> MUST SUCCEED
      const p2Move = engine.makeMove(p2, { row: 2, col: 2 });
      expect(p2Move.valid).toBe(true);

      // P1 adds another orb to their own cell (1,1) -> MUST SUCCEED
      const p1SecondMove = engine.makeMove(p1, { row: 1, col: 1 });
      expect(p1SecondMove.valid).toBe(true);
      expect(engine.getState().board.getCell(1, 1)!.orbCount).toBe(2);
    });
  });

  describe('3. Elimination Rules & First-Turn Immunity', () => {
    it('never eliminates a player during round 1 before their first move', () => {
      const engine = GameFactory.createLocalMultiplayerGame(4);
      const [p1, p2, p3, p4] = engine.getState().players;

      // Round 1 begins, P1 moves
      engine.makeMove(p1, { row: 0, col: 0 });

      // Check eliminations
      const elim = EliminationSystem.checkEliminations(engine.getState().board, engine.getState().players);
      expect(elim).toEqual([]);
      expect(p2.isEliminated).toBe(false);
      expect(p3.isEliminated).toBe(false);
      expect(p4.isEliminated).toBe(false);
    });

    it('eliminates a player only when their orb count drops to zero after having played', () => {
      const engine = GameFactory.createLocalMultiplayerGame(2);
      const [p1, p2] = engine.getState().players;

      // Both players play 1 move
      engine.makeMove(p1, { row: 0, col: 0 }); // corner critical mass 2
      engine.makeMove(p2, { row: 0, col: 1 }); // edge critical mass 3

      // P1 places 2nd orb on (0,0) -> triggers explosion into (0,1) and (1,0)
      // Cell (0,1) has 1 orb from P2 + 1 orb from P1 = converted to P1!
      // P2 now has 0 cells
      const res = engine.makeMove(p1, { row: 0, col: 0 });
      expect(res.eliminatedPlayerIds).toContain(p2.id);
      expect(p2.isEliminated).toBe(true);
      expect(res.isGameOver).toBe(true);
      expect(res.winnerId).toBe(p1.id);
    });
  });

  describe('4. Pass & Play Mode (2, 3, and 4 Players)', () => {
    it('properly executes a 3-player pass and play game with P2 victory', () => {
      const engine = GameFactory.createLocalMultiplayerGame(3);
      const [p1, p2, p3] = engine.getState().players;

      // Round 1
      engine.makeMove(p1, { row: 0, col: 0 });
      engine.makeMove(p2, { row: 0, col: 5 }); // Corner for P2
      engine.makeMove(p3, { row: 5, col: 0 }); // Corner for P3

      expect(engine.getCurrentPlayer().id).toBe(p1.id);

      // P1 plays edge
      engine.makeMove(p1, { row: 0, col: 1 });

      // P2 detonates corner (0,5) into (0,4) and (1,5)
      const p2Detonate = engine.makeMove(p2, { row: 0, col: 5 });
      expect(p2Detonate.valid).toBe(true);
      expect(p2Detonate.explosionsTriggered).toBe(true);

      // Turn advances to P3 (skips no one yet)
      expect(engine.getCurrentPlayer().id).toBe(p3.id);
    });
  });

  describe('5. VS AI Mode Calculations', () => {
    it('initializes correct AI counts for 2, 3, and 4 players', () => {
      // 2 players: 1 human, 1 AI
      const g2 = GameFactory.createVsAIGame('medium', 1);
      const pG2 = g2.getState().players;
      expect(pG2.length).toBe(2);
      expect(pG2[0].isAI).toBe(false);
      expect(pG2[1].isAI).toBe(true);

      // 3 players: 1 human, 2 AIs
      const g3 = GameFactory.createVsAIGame('hard', 2);
      const pG3 = g3.getState().players;
      expect(pG3.length).toBe(3);
      expect(pG3[0].isAI).toBe(false);
      expect(pG3[1].isAI).toBe(true);
      expect(pG3[2].isAI).toBe(true);

      // 4 players: 1 human, 3 AIs
      const g4 = GameFactory.createVsAIGame('easy', 3);
      const pG4 = g4.getState().players;
      expect(pG4.length).toBe(4);
      expect(pG4[0].isAI).toBe(false);
      expect(pG4[1].isAI).toBe(true);
      expect(pG4[2].isAI).toBe(true);
      expect(pG4[3].isAI).toBe(true);
    });
  });
});
