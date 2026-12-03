import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'uk.azlanlens.creatoros',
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
  ios: {
    contentInset: 'automatic',
    preferredContentMode: 'mobile'
  },
  android: {
    webContentsDebuggingEnabled: true,
    allowMixedContent: false,
    backgroundColor: '#07090e'
  }
};

export default config;
