import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { KeepAwake } from '@capacitor-community/keep-awake';
import { AppTheme } from './storage';

export async function initKeepAwake(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    const { isSupported } = await KeepAwake.isSupported();
    if (isSupported) {
      await KeepAwake.keepAwake();
    }
  } catch {
    // Ignore errors when unavailable
  }
}

export async function syncStatusBarTheme(theme: AppTheme): Promise<void> {
  const isOled = theme === 'oled';
  const colorHex = isOled ? '#000000' : '#f7f5f0';

  if (typeof document !== 'undefined') {
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', colorHex);
    }
  }

  if (!Capacitor.isNativePlatform()) return;
  try {
    await StatusBar.setStyle({ style: isOled ? Style.Dark : Style.Light });
    if (Capacitor.getPlatform() === 'android') {
      await StatusBar.setBackgroundColor({ color: colorHex });
    }
  } catch {
    // Ignore errors on platforms without status bar control
  }
}
