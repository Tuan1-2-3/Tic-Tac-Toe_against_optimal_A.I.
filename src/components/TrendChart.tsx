import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getTranslations, type TranslationBundle } from '../game/i18n';
import { buildTrendSeries, type TrendPoint } from '../game/stats';
import type { Language, MatchRecord } from '../game/types';

interface TrendChartProps {
  recentMatches: readonly MatchRecord[];
  language?: Language;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: TrendPoint }>;
  t: TranslationBundle;
}

function TrendTooltip({ active, payload, t }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;

  const outcomeColor =
    point.outcome === 'win'
      ? 'text-[var(--accent-win)]'
      : point.outcome === 'draw'
        ? 'text-[var(--text-secondary)]'
        : 'text-[var(--accent-loss)]';

  return (
    <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-md px-3 py-2 text-xs space-y-1">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
          {t.tooltipGame(point.label)}
        </span>
        <span className={`font-semibold ${outcomeColor}`}>{point.outcomeLabel}</span>
      </div>
      <div className="text-[var(--text-muted)]">
        {point.difficultyLabel} ·{' '}
        <span className="font-mono tabular-nums">{t.tooltipMoves(point.movesCount)}</span>
      </div>
      <div className="pt-1 border-t border-[var(--border-color)] font-mono tabular-nums text-[11px] text-[var(--text-secondary)]">
        {t.wdlShort(point.wins, point.draws, point.losses)}
      </div>
    </div>
  );
}

export function TrendChart({ recentMatches, language = 'vi' }: TrendChartProps) {
  const t = getTranslations(language);
  const data = buildTrendSeries(recentMatches, 10, language);

  return (
    <div className="space-y-2.5" data-testid="trend-chart-section">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold text-[var(--text-secondary)]">{t.trendTitle}</h3>
        <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block w-3 h-0.5 rounded-full bg-[var(--accent-win)]"
            />
            {t.outcomes.win}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block w-3 h-0.5 rounded-full bg-[var(--text-muted)]"
            />
            {t.outcomes.draw}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block w-3 h-0.5 rounded-full bg-[var(--accent-loss)]"
            />
            {t.outcomes.loss}
          </span>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] px-3.5 py-5 text-center text-xs text-[var(--text-subtle)]">
          {t.trendEmpty}
        </div>
      ) : (
        <div
          className="w-full h-[132px] rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] pt-2.5 pr-2 pb-1 pl-0"
          data-testid="trend-chart-container"
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <LineChart data={data} margin={{ top: 6, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid
                stroke="var(--border-color)"
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tick={{ fill: 'var(--text-muted)', fontSize: 10, fontFamily: 'var(--font-mono)' }}
                axisLine={{ stroke: 'var(--border-color)' }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: 'var(--text-muted)', fontSize: 10, fontFamily: 'var(--font-mono)' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<TrendTooltip t={t} />} />
              <Line
                type="monotone"
                dataKey="wins"
                name={t.outcomes.win}
                stroke="var(--accent-win)"
                strokeWidth={2.25}
                dot={{ r: 3, fill: 'var(--accent-win)', strokeWidth: 0 }}
                activeDot={{ r: 5 }}
                animationDuration={220}
              />
              <Line
                type="monotone"
                dataKey="draws"
                name={t.outcomes.draw}
                stroke="var(--text-muted)"
                strokeWidth={2}
                strokeDasharray="4 3"
                dot={{ r: 2.5, fill: 'var(--text-muted)', strokeWidth: 0 }}
                activeDot={{ r: 4.5 }}
                animationDuration={220}
              />
              <Line
                type="monotone"
                dataKey="losses"
                name={t.outcomes.loss}
                stroke="var(--accent-loss)"
                strokeWidth={2.25}
                dot={{ r: 3, fill: 'var(--accent-loss)', strokeWidth: 0 }}
                activeDot={{ r: 5 }}
                animationDuration={220}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
