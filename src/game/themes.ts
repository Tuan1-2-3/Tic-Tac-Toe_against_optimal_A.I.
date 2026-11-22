import type { BoardTheme } from './types';

export interface ThemeOption {
  id: BoardTheme;
  label: string;
  ariaLabel: string;
  previewBg: string;
  previewX: string;
  previewO: string;
}

export const BOARD_THEMES: readonly ThemeOption[] = [
  {
    id: 'classic',
    label: 'Cổ điển',
    ariaLabel: 'Bảng màu Cổ điển (Classic)',
    previewBg: '#F5F2EB',
    previewX: '#D9483B',
    previewO: '#2563EB',
  },
  {
    id: 'ocean',
    label: 'Đại dương',
    ariaLabel: 'Bảng màu Đại dương (Ocean)',
    previewBg: '#D7E7F2',
    previewX: '#E05A47',
    previewO: '#0284C7',
  },
  {
    id: 'dark',
    label: 'Chế độ tối',
    ariaLabel: 'Bảng màu Chế độ tối (Dark Mode)',
    previewBg: '#1A1D24',
    previewX: '#F87171',
    previewO: '#60A5FA',
  },
];

export function isValidBoardTheme(value: unknown): value is BoardTheme {
  return value === 'classic' || value === 'ocean' || value === 'dark';
}
