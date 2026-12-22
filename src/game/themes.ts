import type { BoardTheme, DisplayMode } from './types';

export interface ThemeOption {
  id: BoardTheme;
  previewX: string;
  previewO: string;
  lightCanvas: string;
  darkCanvas: string;
}

// Mirrors the 5 Material You color palettes from the Android app (excluding device wallpaper)
export const BOARD_THEMES: readonly ThemeOption[] = [
  {
    id: 'default',
    previewX: '#D9483B',
    previewO: '#2563EB',
    lightCanvas: '#f5f2eb',
    darkCanvas: '#141311',
  },
  {
    id: 'ocean',
    previewX: '#EC4899',
    previewO: '#0EA5E9',
    lightCanvas: '#eef5f9',
    darkCanvas: '#0f161d',
  },
  {
    id: 'forest',
    previewX: '#EAB308',
    previewO: '#16A34A',
    lightCanvas: '#f1f5ee',
    darkCanvas: '#101612',
  },
  {
    id: 'lavender',
    previewX: '#E879F9',
    previewO: '#7C3AED',
    lightCanvas: '#f5f2fa',
    darkCanvas: '#15121c',
  },
  {
    id: 'sunset',
    previewX: '#F97316',
    previewO: '#0284C7',
    lightCanvas: '#faf3ed',
    darkCanvas: '#18120e',
  },
];

export const DISPLAY_MODES: readonly DisplayMode[] = ['light', 'dark', 'auto'];

export function isValidBoardTheme(value: unknown): value is BoardTheme {
  return (
    value === 'default' ||
    value === 'ocean' ||
    value === 'forest' ||
    value === 'lavender' ||
    value === 'sunset'
  );
}

export function isValidDisplayMode(value: unknown): value is DisplayMode {
  return value === 'light' || value === 'dark' || value === 'auto';
}

export function resolveEffectiveDisplayMode(
  displayMode: DisplayMode,
  prefersDark: boolean
): 'light' | 'dark' {
  if (displayMode === 'auto') {
    return prefersDark ? 'dark' : 'light';
  }
  return displayMode;
}

export function migrateLegacyThemePreference(rawTheme: unknown): {
  theme: BoardTheme;
  displayMode?: DisplayMode;
} {
  if (isValidBoardTheme(rawTheme)) {
    return { theme: rawTheme };
  }
  if (rawTheme === 'classic') {
    return { theme: 'default', displayMode: 'light' };
  }
  if (rawTheme === 'dark') {
    return { theme: 'default', displayMode: 'dark' };
  }
  return { theme: 'default' };
}

export function getThemeMetaColor(theme: BoardTheme, mode: 'light' | 'dark'): string {
  const found = BOARD_THEMES.find((item) => item.id === theme) ?? BOARD_THEMES[0];
  return mode === 'dark' ? found.darkCanvas : found.lightCanvas;
}
