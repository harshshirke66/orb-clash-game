import Phaser from 'phaser';
import { BootScene } from '../scenes/BootScene';
import { LoadingScene } from '../scenes/LoadingScene';
import { MenuScene } from '../scenes/MenuScene';
import { SetupScene } from '../scenes/SetupScene';
import { GameScene } from '../scenes/GameScene';
import { ResultScene } from '../scenes/ResultScene';

// Automatically enforce High-DPI crisp text rendering across all scenes
if (typeof window !== 'undefined' && Phaser?.GameObjects?.GameObjectFactory) {
  const origTextFactory = Phaser.GameObjects.GameObjectFactory.prototype.text;
  Phaser.GameObjects.GameObjectFactory.prototype.text = function (
    this: Phaser.GameObjects.GameObjectFactory,
    x: number,
    y: number,
    text: string | string[],
    style?: Phaser.Types.GameObjects.Text.TextStyle
  ) {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
    let fontFamily = style?.fontFamily || "'Outfit', 'Rajdhani', system-ui, sans-serif";
    if (!fontFamily.includes('Segoe UI Emoji')) {
      fontFamily = `${fontFamily}, 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif`;
    }
    const targetStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      resolution: dpr,
      fontFamily,
      ...style
    };
    targetStyle.fontFamily = fontFamily;
    if (style?.resolution) {
      targetStyle.resolution = style.resolution;
    }
    return origTextFactory.call(this, x, y, text, targetStyle);
  };
}

export const createPhaserConfig = (containerId: string = 'game-container'): Phaser.Types.Core.GameConfig => {
  return {
    type: Phaser.AUTO,
    parent: containerId,
    backgroundColor: '#070913',
    disableContextMenu: true,
    autoFocus: true,
    scale: {
      mode: Phaser.Scale.RESIZE,
      parent: containerId,
      width: '100%',
      height: '100%',
      autoCenter: Phaser.Scale.CENTER_BOTH,
      autoRound: true
    },
    render: {
      antialias: true,
      antialiasGL: true,
      roundPixels: true,
      powerPreference: 'high-performance'
    },
    scene: [BootScene, LoadingScene, MenuScene, SetupScene, GameScene, ResultScene]
  };
};
