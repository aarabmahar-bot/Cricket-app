import React from 'react';
import { ShotZone } from '../types';

interface WagonWheelProps {
  selectedZone?: ShotZone;
  onSelectZone?: (zone: ShotZone) => void;
  interactive?: boolean;
  shots?: { zone: ShotZone; runs: number }[];
}

const ZONES: { id: ShotZone; label: string; cx: number; cy: number; angle: string }[] = [
  { id: 'third_man', label: 'Third Man', cx: 110, cy: 60, angle: 'Top Right' },
  { id: 'point', label: 'Point / Backward Point', cx: 160, cy: 100, angle: 'Right' },
  { id: 'cover', label: 'Cover / Extra Cover', cx: 160, cy: 150, angle: 'Bottom Right' },
  { id: 'long_off', label: 'Long Off', cx: 120, cy: 180, angle: 'Bottom Mid-Right' },
  { id: 'long_on', label: 'Long On', cx: 80, cy: 180, angle: 'Bottom Mid-Left' },
  { id: 'mid_wicket', label: 'Mid Wicket', cx: 40, cy: 150, angle: 'Bottom Left' },
  { id: 'square_leg', label: 'Square Leg', cx: 40, cy: 100, angle: 'Left' },
  { id: 'fine_leg', label: 'Fine Leg', cx: 80, cy: 60, angle: 'Top Left' },
];

export const WagonWheel: React.FC<WagonWheelProps> = ({
  selectedZone,
  onSelectZone,
  interactive = false,
  shots = [],
}) => {
  return (
    <div className="relative w-full max-w-xs mx-auto aspect-square bg-emerald-950/80 rounded-full border-4 border-emerald-500/30 p-2 shadow-inner overflow-hidden flex items-center justify-center">
      {/* Outer Boundary Line */}
      <svg viewBox="0 0 200 200" className="w-full h-full">
        {/* Ground Circle */}
        <circle cx="100" cy="100" r="92" fill="#064e3b" stroke="#10b981" strokeWidth="2" strokeDasharray="4 2" />
        {/* 30-Yard Circle */}
        <circle cx="100" cy="100" r="55" fill="none" stroke="#34d399" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
        {/* Pitch Rectangle */}
        <rect x="94" y="80" width="12" height="40" fill="#d97706" opacity="0.8" rx="1" />
        <line x1="90" y1="85" x2="110" y2="85" stroke="#ffffff" strokeWidth="1.5" />
        <line x1="90" y1="115" x2="110" y2="115" stroke="#ffffff" strokeWidth="1.5" />

        {/* Shot Lines if provided */}
        {shots.map((shot, idx) => {
          const z = ZONES.find((zn) => zn.id === shot.zone);
          if (!z) return null;
          const color = shot.runs === 6 ? '#a855f7' : shot.runs === 4 ? '#eab308' : '#38bdf8';
          return (
            <line
              key={idx}
              x1="100"
              y1="100"
              x2={z.cx}
              y2={z.cy}
              stroke={color}
              strokeWidth={shot.runs === 6 ? '2.5' : shot.runs === 4 ? '2' : '1.2'}
              opacity="0.8"
            />
          );
        })}

        {/* Selected Zone Ray */}
        {selectedZone && (
          <line
            x1="100"
            y1="100"
            x2={ZONES.find((z) => z.id === selectedZone)?.cx || 100}
            y2={ZONES.find((z) => z.id === selectedZone)?.cy || 100}
            stroke="#f59e0b"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        )}
      </svg>

      {/* Interactive Overlay Buttons */}
      {ZONES.map((zone) => {
        const isSelected = selectedZone === zone.id;
        return (
          <button
            key={zone.id}
            type="button"
            disabled={!interactive}
            onClick={() => onSelectZone && onSelectZone(zone.id)}
            title={zone.label}
            style={{
              left: `${(zone.cx / 200) * 100}%`,
              top: `${(zone.cy / 200) * 100}%`,
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded text-[10px] font-bold transition-all ${
              isSelected
                ? 'bg-amber-400 text-slate-950 scale-110 shadow-lg ring-2 ring-white z-10'
                : interactive
                ? 'bg-slate-900/80 text-emerald-300 hover:bg-emerald-600 hover:text-white border border-emerald-500/30'
                : 'bg-slate-900/60 text-slate-300 text-[9px]'
            }`}
          >
            {zone.label.split('/')[0]}
          </button>
        );
      })}
    </div>
  );
};
