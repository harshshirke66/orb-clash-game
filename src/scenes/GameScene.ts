import Phaser from 'phaser';
import { GameEngine } from '../core/GameEngine';
import { GameFactory } from '../core/GameFactory';
import { BoardRenderer } from '../rendering/BoardRenderer';
import { AnimationController } from '../rendering/AnimationController';
import { HUD } from '../ui/HUD';
import { DialogManager } from '../ui/DialogManager';
import { AIController } from '../ai/AIController';
import { SaveManager } from '../storage/SaveManager';
import { PlatformAdapter } from '../platform/PlatformAdapter';
import { SoundManager } from '../audio/SoundManager';
import { AIDifficulty, GameMode } from '../types/game';

interface GameSceneInitData {
  mode?: GameMode;
  playerCount?: number;
  difficulty?: AIDifficulty;
}

export class GameScene extends Phaser.Scene {
  public static readonly KEY = 'GameScene';

  private engine!: GameEngine;
  private boardRenderer!: BoardRenderer;
  private animationController!: AnimationController;
  private hud!: HUD;
  private dialogManager!: DialogManager;
  private saveManager!: SaveManager;
  private platform!: PlatformAdapter;

  private mode: GameMode = 'vs_ai';
  private playerCount: number = 2;
  private difficulty: AIDifficulty = 'medium';
  private isPaused: boolean = false;
  private isAITurnInProgress: boolean = false;
  private isProcessingMove: boolean = false;
  private isGameOverHandled: boolean = false;
  private pendingMove: { row: number; col: number; time: number } | null = null;
  private inputGracePeriodUntil: number = 0;
  private bgGraphic!: Phaser.GameObjects.Graphics;

  constructor() {
    super(GameScene.KEY);
  }

  public init(data: GameSceneInitData): void {
    if (data.mode) this.mode = data.mode;
    if (data.playerCount) this.playerCount = data.playerCount;
    if (data.difficulty) this.difficulty = data.difficulty;

    // Reset all game lifecycle and move handling flags for every new match!
    this.isPaused = false;
    this.isAITurnInProgress = false;
    this.isProcessingMove = false;
    this.isGameOverHandled = false;
    this.pendingMove = null;
    this.inputGracePeriodUntil = 0;
  }

  public create(): void {
    const { width, height } = this.scale;

    // Ensure flags are completely clean even on direct scene.restart()
    this.isPaused = false;
    this.isAITurnInProgress = false;
    this.isProcessingMove = false;
    this.isGameOverHandled = false;
    this.pendingMove = null;
    this.inputGracePeriodUntil = Date.now() + 250;

    this.saveManager = this.registry.get('saveManager') as SaveManager;
    this.platform = this.registry.get('platform') as PlatformAdapter;
    this.dialogManager = new DialogManager(this, this.saveManager);

    // Deep cyber background
    this.bgGraphic = this.add.graphics();
    this.drawBackground(width, height);

    // 1. Initialize Engine
    if (this.mode === 'vs_ai') {
      this.engine = GameFactory.createVsAIGame(this.difficulty, this.playerCount - 1);
    } else {
      this.engine = GameFactory.createLocalMultiplayerGame(this.playerCount);
    }

    // 2. Initialize Rendering & Animation Systems
    this.boardRenderer = new BoardRenderer(this);
    this.animationController = new AnimationController(this, this.boardRenderer);

    // 3. Layout calculation
    this.boardRenderer.calculateLayout(width, height);
    this.boardRenderer.renderBoard(this.engine.getState().board, this.engine.getState().players);

    // 4. Initialize HUD
    this.hud = new HUD(this);
    this.hud.create(width, height);
    this.updateHUD();

    // 5. Connect Interaction Callbacks
    this.boardRenderer.setOnCellClick((r, c) => {
      this.handlePlayerCellClick(r, c);
    });

    this.hud.setOnPauseClick(() => {
      this.pauseGame();
    });

    // 6. Platform lifecycle pause / resume hooks
    if (this.platform) {
      this.platform.onPause(() => this.pauseGame());
      this.platform.onResume(() => this.resumeGame());
    }

    // 7. Handle window resizing with clean lifecycle cleanup
    const resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.handleResize(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', resizeHandler);

    // 8. Hook shutdown event properly so state and listeners clean up completely
    this.events.once('shutdown', () => {
      this.scale.off('resize', resizeHandler);
      this.shutdown();
    });
  }

  private updateHUD(): void {
    const state = this.engine.getState();
    const current = this.engine.getCurrentPlayer();
    this.hud.update(
      state.players,
      current,
      state.board,
      state.statistics.getSnapshot().totalMoves + 1,
      this.scale.width,
      this.scale.height,
      state.statistics.getSnapshot(),
      this.isAITurnInProgress
    );
  }

  private getBufferedMove(): { row: number; col: number; time: number } | null {
    return this.pendingMove;
  }

  private async handlePlayerCellClick(row: number, col: number): Promise<void> {
    if (this.isPaused || this.engine.getState().isGameOver || this.isGameOverHandled) {
      return;
    }

    // Ignore ghost taps/finger releases bleeding over from scene transition buttons
    if (Date.now() < this.inputGracePeriodUntil) {
      return;
    }

    const currentPlayer = this.engine.getCurrentPlayer();
    if (currentPlayer.isAI) {
      return; // Ignore human taps while AI's turn
    }

    // If an animation or move is momentarily in progress, buffer the tap (up to 400ms)
    // so rapid player taps never feel lost or unresponsive!
    if (this.isProcessingMove || this.animationController.isAnimating || this.isAITurnInProgress) {
      this.pendingMove = { row, col, time: Date.now() };
      return;
    }

    this.pendingMove = null;
    this.isProcessingMove = true;
    try {
      await this.processMove(currentPlayer.id, { row, col });
    } catch (err) {
      console.warn('[GameScene] Error handling player move:', err);
    } finally {
      this.isProcessingMove = false;

      // Check if a buffered tap occurred during animation
      const nextMove = this.getBufferedMove();
      this.pendingMove = null;

      if (
        nextMove &&
        Date.now() - nextMove.time < 500 &&
        !this.engine.getCurrentPlayer().isAI &&
        !this.engine.getState().isGameOver &&
        !this.isGameOverHandled
      ) {
        this.handlePlayerCellClick(nextMove.row, nextMove.col);
      }
    }
  }

  private async processMove(playerId: number, target: { row: number; col: number }): Promise<void> {
    if (this.isGameOverHandled || this.engine.getState().isGameOver) return;

    const player = this.engine.getState().players.find((p) => p.id === playerId);
    if (!player) return;

    // Execute move on engine
    const result = this.engine.makeMove(player, target);

    if (!result.valid) {
      // Invalid moves do not consume a turn, but provide tactile & audio feedback
      SoundManager.getInstance()?.playInvalidMove();
      this.boardRenderer.shakeCell(target.row, target.col);
      return;
    }

    // Play animation with safety timeout race
    try {
      await Promise.race([
        this.animationController.playMoveAnimation(
          target,
          player.id,
          result.explosionSteps,
          this.engine.getState().board,
          this.engine.getState().players
        ),
        new Promise((resolve) => setTimeout(resolve, 5000))
      ]);
    } catch (err) {
      console.warn('[GameScene] Animation warning:', err);
    }

    // If any players were eliminated
    if (result.eliminatedPlayerIds && result.eliminatedPlayerIds.length > 0) {
      SoundManager.getInstance()?.playElimination();
    }

    this.updateHUD();

    // Check game over conditions
    const activePlayers = this.engine.getState().players.filter((p) => !p.isEliminated);
    if (result.isGameOver || this.engine.getState().isGameOver || activePlayers.length <= 1) {
      const winnerId = result.winnerId ?? this.engine.getState().winnerId ?? activePlayers[0]?.id ?? null;
      await this.handleGameOver(winnerId);
      return;
    }

    // If next player is AI, schedule AI turn
    const nextPlayer = this.engine.getCurrentPlayer();
    if (nextPlayer.isAI) {
      this.scheduleAITurn();
    }
  }

  private async scheduleAITurn(): Promise<void> {
    if (this.isAITurnInProgress || this.engine.getState().isGameOver || this.isGameOverHandled) {
      return;
    }

    const activePlayers = this.engine.getState().players.filter((p) => !p.isEliminated);
    if (activePlayers.length <= 1) {
      await this.handleGameOver(activePlayers[0]?.id ?? null);
      return;
    }

    this.isAITurnInProgress = true;
    this.updateHUD();

    try {
      const aiPlayer = this.engine.getCurrentPlayer();
      if (!aiPlayer.isAI) return;

      // AI thinking delay
      const move = await AIController.selectMoveWithDelay(this.engine, aiPlayer);

      if (move && !this.engine.getState().isGameOver && !this.isGameOverHandled) {
        await this.processMove(aiPlayer.id, move);
      }
    } catch (err) {
      console.warn('[GameScene] Error during AI turn:', err);
    } finally {
      this.isAITurnInProgress = false;
      this.updateHUD();

      // Ensure subsequent AI turns in multi-AI games execute seamlessly
      const nextCurrent = this.engine.getCurrentPlayer();
      if (nextCurrent.isAI && !this.engine.getState().isGameOver && !this.isGameOverHandled) {
        this.scheduleAITurn();
      }
    }
  }

  private async handleGameOver(winnerId: number | null | undefined): Promise<void> {
    if (this.isGameOverHandled) return;
    this.isGameOverHandled = true;

    this.engine.getState().isGameOver = true;
    this.engine.getState().winnerId = winnerId ?? null;

    const stats = this.engine.getState().statistics.getSnapshot();
    const isHumanWinner = this.mode === 'vs_ai' ? winnerId === 1 : winnerId !== null;

    SoundManager.getInstance()?.playVictory();

    // Persist score & statistics via SaveManager and platform
    try {
      await this.saveManager.recordGameResult(stats, isHumanWinner);
    } catch (err) {
      console.warn('[GameScene] Save error:', err);
    }

    // Short victory delay before transitioning to ResultScene (with guaranteed fallback)
    const transition = () => {
      this.scene.start('ResultScene', {
        stats,
        winnerId,
        players: this.engine.getState().players,
        mode: this.mode,
        playerCount: this.playerCount,
        difficulty: this.difficulty
      });
    };

    const fallbackTimer = setTimeout(transition, 1100);
    this.time.delayedCall(1000, () => {
      clearTimeout(fallbackTimer);
      transition();
    });
  }

  private pauseGame(): void {
    if (this.isPaused || this.engine.getState().isGameOver) return;
    this.isPaused = true;

    this.dialogManager.showPauseDialog(
      () => this.resumeGame(),
      () => {
        this.isPaused = false;
        this.scene.restart();
      },
      () => {
        this.isPaused = false;
        this.scene.start('MenuScene');
      }
    );
  }

  private resumeGame(): void {
    this.isPaused = false;
    this.dialogManager.closeCurrentDialog();

    // If AI's turn was pending, trigger it
    if (this.engine.getCurrentPlayer().isAI && !this.animationController.isAnimating) {
      this.scheduleAITurn();
    }
  }

  private drawBackground(width: number, height: number): void {
    this.bgGraphic.clear();
    this.bgGraphic.fillStyle(0x070913, 1.0);
    this.bgGraphic.fillRect(0, 0, width, height);
  }

  private handleResize(width: number, height: number): void {
    this.drawBackground(width, height);
    this.boardRenderer.calculateLayout(width, height);
    this.boardRenderer.renderBoard(this.engine.getState().board, this.engine.getState().players);
    this.hud.create(width, height);
    this.updateHUD();
  }

  public shutdown(): void {
    try {
      this.boardRenderer?.destroy();
      this.hud?.destroy();
    } catch (_) {}
    this.isPaused = false;
    this.isAITurnInProgress = false;
    this.isProcessingMove = false;
    this.isGameOverHandled = false;
    this.pendingMove = null;
  }
}

