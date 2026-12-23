import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.orbclash.chainreaction',
  appName: 'Orb Clash: Chain Reaction',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;

