import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { Preferences } from '@capacitor/preferences';

export function isNativeAndroid(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export async function syncNativeSystemBars(resolvedTheme: 'light' | 'dark'): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await StatusBar.setOverlaysWebView({ overlay: true });
    await StatusBar.setStyle({
      style: resolvedTheme === 'dark' ? Style.Dark : Style.Light,
    });
  } catch {
    // Safe no-op on unsupported WebViews
  }
}

export async function hideNativeSplash(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await SplashScreen.hide();
  } catch {
    // Safe no-op
  }
}

/**
 * Mirrors key-value data to Capacitor Preferences on native Android so data
 * survives WebView cache evictions, while keeping synchronous localStorage reads
 * instant on cold start.
 */
export async function mirrorPreference(key: string, value: string | null): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    if (value === null) {
      await Preferences.remove({ key });
    } else {
      await Preferences.set({ key, value });
    }
  } catch {
    // Non-fatal
  }
}

export async function clearAllNativePreferences(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await Preferences.clear();
  } catch {
    // Non-fatal
  }
}

/**
 * Attempts to open Android App Info / Permissions settings on native devices.
 * Returns true if a native settings deep-link was triggered.
 */
export function openAndroidAppSettings(): boolean {
  if (!isNativeAndroid()) return false;
  try {
    window.location.href = 'intent:#Intent;action=android.settings.APPLICATION_DETAILS_SETTINGS;scheme=package;S.package=com.cleartop3.app;end';
    return true;
  } catch {
    return false;
  }
}
