import type { FC, ReactNode } from 'react';

export const STORY_W = 540;
export const STORY_H = 960;
export const STORY_SLIDE_MS = 6000;

// Brand-fixed palette so exported PNGs look identical in either site theme.
export const S = {
  bg: '#0d0d0d',
  panel: '#1a1a1a',
  green: '#1db954',
  greenDark: '#14833b',
  gold: '#f0c75e',
  purple: '#b565d8',
  text: '#ffffff',
  dim: '#b3b3b3',
};

export const fmtHours = (ms: number): string => {
  const h = ms / 3_600_000;
  return h >= 100 ? `${Math.round(h)}` : h.toFixed(1);
};

export const StoryFrame: FC<{ children: ReactNode }> = ({ children }) => (
  <div
    className="relative flex flex-col overflow-hidden"
    style={{
      width: STORY_W,
      height: STORY_H,
      background: `linear-gradient(180deg, ${S.bg} 0%, #050505 100%)`,
      color: S.text,
      fontFamily: 'inherit',
    }}>
    <div
      className="pointer-events-none absolute inset-0 opacity-[0.07]"
      style={{
        backgroundImage:
          'radial-gradient(circle at 1px 1px, #fff 1px, transparent 0)',
        backgroundSize: '28px 28px',
      }}
    />
    <div className="relative flex h-full flex-col p-10">{children}</div>
  </div>
);

export const StoryKicker: FC<{ children: ReactNode }> = ({ children }) => (
  <p
    className="text-[13px] font-bold tracking-[0.3em] uppercase"
    style={{ color: S.green }}>
    {children}
  </p>
);

export const StoryBig: FC<{ children: ReactNode; size?: number }> = ({
  children,
  size = 96,
}) => (
  <div
    className="leading-none font-black"
    style={{ fontSize: size, color: S.text }}>
    {children}
  </div>
);

export const StoryLabel: FC<{ children: ReactNode }> = ({ children }) => (
  <p
    className="text-[15px] font-semibold tracking-wider uppercase"
    style={{ color: S.dim }}>
    {children}
  </p>
);

export const StoryStat: FC<{
  label: string;
  value: ReactNode;
  accent?: string;
}> = ({ label, value, accent }) => (
  <div className="rounded-2xl p-4" style={{ background: S.panel }}>
    <StoryLabel>{label}</StoryLabel>
    <div
      className="mt-1 font-black"
      style={{ fontSize: 34, color: accent ?? S.text }}>
      {value}
    </div>
  </div>
);

export const StoryFooter: FC<{ index: number; count: number }> = ({
  index,
  count,
}) => (
  <div className="mt-auto flex items-center justify-between pt-6">
    <span className="text-xs font-semibold" style={{ color: S.dim }}>
      companion.spotify.com
    </span>
    <span className="text-xs" style={{ color: S.dim }}>
      {index + 1} / {count}
    </span>
  </div>
);
