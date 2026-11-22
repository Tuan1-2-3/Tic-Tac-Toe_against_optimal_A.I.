import type { PlayerMark } from '../game/types';

interface MarkIconProps {
  mark: PlayerMark;
  size?: 'sm' | 'md' | 'lg';
  ghost?: boolean;
  animate?: boolean;
  isWinningCell?: boolean;
}

export function MarkIcon({
  mark,
  size = 'lg',
  ghost = false,
  animate = true,
  isWinningCell = false,
}: MarkIconProps) {
  const sizeClass =
    size === 'sm' ? 'w-4 h-4' : size === 'md' ? 'w-7 h-7' : 'w-14 h-14 sm:w-16 sm:h-16';

  if (mark === 'X') {
    const colorClass = ghost
      ? 'text-[var(--mark-x)] opacity-30'
      : isWinningCell
        ? 'text-[var(--mark-x-win)]'
        : 'text-[var(--mark-x)]';
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className={`${sizeClass} ${colorClass} transition-colors duration-150`}
      >
        <path
          d="M16 16L48 48"
          stroke="currentColor"
          strokeWidth={size === 'sm' ? 7 : 6.5}
          strokeLinecap="round"
          className={animate && !ghost ? 'animate-draw-mark' : undefined}
        />
        <path
          d="M48 16L16 48"
          stroke="currentColor"
          strokeWidth={size === 'sm' ? 7 : 6.5}
          strokeLinecap="round"
          className={animate && !ghost ? 'animate-draw-mark' : undefined}
        />
      </svg>
    );
  }

  const colorClass = ghost
    ? 'text-[var(--mark-o)] opacity-30'
    : isWinningCell
      ? 'text-[var(--mark-o-win)]'
      : 'text-[var(--mark-o)]';

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`${sizeClass} ${colorClass} transition-colors duration-150`}
    >
      <circle
        cx="32"
        cy="32"
        r="17"
        stroke="currentColor"
        strokeWidth={size === 'sm' ? 7 : 6.5}
        strokeLinecap="round"
        className={animate && !ghost ? 'animate-draw-mark' : undefined}
      />
    </svg>
  );
}
