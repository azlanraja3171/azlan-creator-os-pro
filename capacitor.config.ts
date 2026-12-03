import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.zentrastudio.app',
  appName: 'Zentra Studio',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    iosScheme: 'https'
  },
  plugins: {
    SystemBars: {
      insetsHandling: 'disable'
    }
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#090c14',
    webContentsDebuggingEnabled: true
  }
};

export default config;
