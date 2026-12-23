import Phaser from 'phaser';
import { createPhaserConfig } from './AppConfig';

export class GameApp {
  private game: Phaser.Game;

  constructor(containerId: string = 'game-container') {
    const config = createPhaserConfig(containerId);
    this.game = new Phaser.Game(config);
  }

  public getGame(): Phaser.Game {
    return this.game;
  }

  public destroy(removeCanvas: boolean = true): void {
    this.game.destroy(removeCanvas);
  }
}

