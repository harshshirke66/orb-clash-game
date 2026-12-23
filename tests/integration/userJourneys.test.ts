import { describe, it, expect } from 'vitest';
import { GameFactory } from '../../src/core/GameFactory';
import { AIController } from '../../src/ai/AIController';

describe('User Journey & Complete Gameplay Integration', () => {
  it('User Journey 1: Full 2-player match with multiple turns, cascading explosions, elimination, and victory', () => {
    // 1. Start two-player local multiplayer game
    const engine = GameFactory.createLocalMultiplayerGame(2);
    expect(engine.getState().players.length).toBe(2);

    const p1 = engine.getState().players[0];
    const p2 = engine.getState().players[1];

    // Turn 1 (P1): Corner (0,0) [Critical Mass 2]
    expect(engine.getCurrentPlayer().id).toBe(p1.id);
    const m1 = engine.makeMove(p1, { row: 0, col: 0 });
    expect(m1.valid).toBe(true);
    expect(m1.explosionsTriggered).toBe(false);
    expect(engine.getCurrentPlayer().id).toBe(p2.id);

    // Turn 2 (P2): Edge (0,1) [Critical Mass 3]
    const m2 = engine.makeMove(p2, { row: 0, col: 1 });
    expect(m2.valid).toBe(true);
    expect(m2.explosionsTriggered).toBe(false);
    expect(engine.getCurrentPlayer().id).toBe(p1.id);

    // Turn 3 (P1): Edge (1,0) [Critical Mass 3]
    const m3 = engine.makeMove(p1, { row: 1, col: 0 });
    expect(m3.valid).toBe(true);
    expect(engine.getCurrentPlayer().id).toBe(p2.id);

    // Turn 4 (P2): Places another orb on (0,1) -> now has 2 orbs (needs 3 to explode)
    const m4 = engine.makeMove(p2, { row: 0, col: 1 });
    expect(m4.valid).toBe(true);
    expect(engine.getCurrentPlayer().id).toBe(p1.id);

    // Turn 5 (P1): Places 2nd orb on Corner (0,0) -> TRIGGERS EXPLOSION!
    // (0,0) explodes into (0,1) and (1,0).
    // Cell (0,1) receives 1 orb from P1 -> now has 2 + 1 = 3 orbs!
    // Cell (0,1) reaches critical mass 3 and explodes, converting everything to P1!
    // P2 is eliminated, P1 wins!
    const m5 = engine.makeMove(p1, { row: 0, col: 0 });
    expect(m5.valid).toBe(true);
    expect(m5.explosionsTriggered).toBe(true);
    expect(m5.explosionSteps!.length).toBeGreaterThanOrEqual(2);
    expect(m5.eliminatedPlayerIds).toContain(p2.id);
    expect(m5.isGameOver).toBe(true);
    expect(m5.winnerId).toBe(p1.id);

    // Verify stats
    const stats = engine.getState().statistics.getSnapshot();
    expect(stats.totalMoves).toBe(5);
    expect(stats.totalExplosions).toBeGreaterThanOrEqual(2);
    expect(stats.maxChainReaction).toBeGreaterThanOrEqual(2);
    expect(stats.winnerId).toBe(p1.id);

    // 7. Start another match
    const newEngine = GameFactory.createLocalMultiplayerGame(2);
    expect(newEngine.getState().isGameOver).toBe(false);
    expect(newEngine.getState().board.getAllCells().every((c) => c.isEmpty())).toBe(true);
  });

  it('User Journey 2: 3-player match with progressive player elimination', () => {
    const engine = GameFactory.createLocalMultiplayerGame(3);
    const [p1, p2, p3] = engine.getState().players;

    // Round 1: Each player places 1 orb
    engine.makeMove(p1, { row: 0, col: 0 });
    engine.makeMove(p2, { row: 0, col: 1 });
    engine.makeMove(p3, { row: 5, col: 5 });

    // P1 explodes (0,0) capturing (0,1) from P2
    const mP1 = engine.makeMove(p1, { row: 0, col: 0 });
    expect(mP1.explosionsTriggered).toBe(true);
    expect(mP1.eliminatedPlayerIds).toContain(p2.id);

    // P2 is eliminated, so game is NOT over because P3 is still alive!
    expect(mP1.isGameOver).toBe(false);

    // Next turn must skip eliminated P2 and go directly to P3!
    expect(engine.getCurrentPlayer().id).toBe(p3.id);
  });

  it('User Journey 3: Play vs AI (Easy, Medium, and Hard) until moves execute legally', () => {
    const difficulties = ['easy', 'medium', 'hard'] as const;

    for (const diff of difficulties) {
      const engine = GameFactory.createVsAIGame(diff, 1);
      const human = engine.getCurrentPlayer();

      // Human turn
      const humanMove = engine.makeMove(human, { row: 0, col: 0 });
      expect(humanMove.valid).toBe(true);

      // AI turn
      const ai = engine.getCurrentPlayer();
      expect(ai.isAI).toBe(true);
      expect(ai.aiDifficulty).toBe(diff);

      const aiMove = AIController.selectMove(engine, ai);
      expect(aiMove).not.toBeNull();

      const aiResult = engine.makeMove(ai, aiMove!);
      expect(aiResult.valid).toBe(true);
      expect(aiResult.playerId).toBe(ai.id);
    }
  });

  it('User Journey 4: 4-player game with all four player colors (Red, Blue, Green, Yellow)', () => {
    const engine = GameFactory.createLocalMultiplayerGame(4);
    const players = engine.getState().players;

    expect(players.length).toBe(4);
    expect(players[0].colorName).toBe('red');
    expect(players[1].colorName).toBe('blue');
    expect(players[2].colorName).toBe('green');
    expect(players[3].colorName).toBe('yellow');

    // Round of valid moves for each of the 4 players
    players.forEach((player, i) => {
      expect(engine.getCurrentPlayer().id).toBe(player.id);
      const res = engine.makeMove(player, { row: i, col: i });
      expect(res.valid).toBe(true);
    });

    // Should wrap back around to Player 1
    expect(engine.getCurrentPlayer().id).toBe(players[0].id);
  });

  it('User Journey 5: Consecutive matches - verifies match 2 plays without lingering game over flags', () => {
    // Match 1
    const match1 = GameFactory.createLocalMultiplayerGame(2);
    const [m1p1, m1p2] = match1.getState().players;
    match1.makeMove(m1p1, { row: 0, col: 0 });
    match1.makeMove(m1p2, { row: 0, col: 1 });
    const finishMove = match1.makeMove(m1p1, { row: 0, col: 0 });
    expect(finishMove.isGameOver).toBe(true);

    // Match 2 (Simulates Play Again / Rematch)
    const match2 = GameFactory.createLocalMultiplayerGame(2);
    expect(match2.getState().isGameOver).toBe(false);
    expect(match2.getState().winnerId).toBeNull();

    const [m2p1, m2p2] = match2.getState().players;
    expect(m2p1.isEliminated).toBe(false);
    expect(m2p2.isEliminated).toBe(false);

    // First move in Match 2 must succeed immediately
    const firstMoveM2 = match2.makeMove(m2p1, { row: 2, col: 2 });
    expect(firstMoveM2.valid).toBe(true);
    expect(match2.getState().board.getCell(2, 2)!.orbCount).toBe(1);
    expect(match2.getState().board.getCell(2, 2)!.ownerId).toBe(m2p1.id);
  });
});

