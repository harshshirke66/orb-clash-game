import { PlayerColorDef, PlayerColorName } from '../types/game';

export const PLAYER_COLORS: Record<PlayerColorName, PlayerColorDef> = {
  red: {
    name: 'red',
    hex: '#FF3366',
    rgb: 0xff3366,
    glowHex: '#FF6699',
    darkHex: '#80112F'
  },
  blue: {
    name: 'blue',
    hex: '#00D2FF',
    rgb: 0x00d2ff,
    glowHex: '#66E5FF',
    darkHex: '#005F80'
  },
  green: {
    name: 'green',
    hex: '#00FF88',
    rgb: 0x00ff88,
    glowHex: '#66FFAA',
    darkHex: '#007A3D'
  },
  yellow: {
    name: 'yellow',
    hex: '#FFD600',
    rgb: 0xffd600,
    glowHex: '#FFE566',
    darkHex: '#806A00'
  }
};

export const DEFAULT_PLAYER_COLORS: PlayerColorName[] = ['red', 'blue', 'green', 'yellow'];

