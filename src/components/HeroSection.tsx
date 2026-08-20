import React from 'react';
import { useACB } from '../context/ACBContext';
import { ShieldCheck, Trophy, UserPlus, Zap } from 'lucide-react';

interface HeroSectionProps {
  onOpenTeamModal: () => void;
  onOpenPlayerModal: () => void;
  onSelectView: (view: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenTeamModal,
  onOpenPlayerModal,
  onSelectView,
}) => {
  const { matches, teams, players, tournaments } = useACB();

  const liveMatch = matches.find((m) => m.status === 'live') || matches[0];

  return (
    <div className="relative overflow-hidden rounded-3xl bg-slate-900 border border-slate-800 text-white shadow-2xl">
      {/* Background Hero Banner Image with Overlay Gradient */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-25"
        style={{
          backgroundImage:
            'url("https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1600&q=80")',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/90 to-slate-950/80" />

      {/* Hero Content */}
      <div className="relative z-10 p-6 sm:p-10 lg:p-12 max-w-6xl mx-auto space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Text & CTAs */}
          <div className="lg:col-span-7 space-y-4 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-extrabold uppercase tracking-widest">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              Azad Cricket Board Official Portal
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
              Powering Professional <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300">Cricket Management</span> & Real-Time Analytics
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal max-w-xl">
              Official ball-by-ball live scoring engine, player career statistics, automated tournament points tables, team registration, and ICC-spec rankings for Azad Cricket Board.
            </p>

            {/* Quick CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => onSelectView('matches')}
                className="px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-emerald-950/60 flex items-center gap-2 transition-transform active:scale-95"
              >
                <Zap className="w-4 h-4" /> Live Scoring & Matches
              </button>

              <button
                onClick={onOpenTeamModal}
                className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl border border-slate-700 flex items-center gap-2 transition-all"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> Register Team
              </button>

              <button
                onClick={onOpenPlayerModal}
                className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl border border-slate-700 flex items-center gap-2 transition-all"
              >
                <UserPlus className="w-4 h-4 text-amber-400" /> Register Player
              </button>
            </div>
          </div>

          {/* Right Spotlight Live Match Widget */}
          <div className="lg:col-span-5">
            {liveMatch && (
              <div
                onClick={() => onSelectView('matches')}
                className="bg-slate-950/80 border border-emerald-500/40 hover:border-emerald-400 rounded-2xl p-5 shadow-2xl space-y-4 cursor-pointer backdrop-blur-md transition-all group"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-black uppercase tracking-wider animate-pulse flex items-center gap-1">
                    <Zap className="w-3 h-3" /> MATCH SPOTLIGHT
                  </span>
                  <span className="text-xs text-slate-400 font-mono">{liveMatch.ground}</span>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <img src={liveMatch.teamALogo} alt="" className="w-8 h-8 rounded-full object-cover border border-slate-700" />
                      <span className="font-extrabold text-sm text-white group-hover:text-emerald-400">{liveMatch.teamAName}</span>
                    </div>
                    <span className="font-black text-lg text-emerald-400">
                      {liveMatch.teamAScore?.runs || 0}/{liveMatch.teamAScore?.wickets || 0}
                      <span className="text-xs font-normal text-slate-400 ml-1">({liveMatch.teamAScore?.overs || 0} ov)</span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <img src={liveMatch.teamBLogo} alt="" className="w-8 h-8 rounded-full object-cover border border-slate-700" />
                      <span className="font-extrabold text-sm text-slate-300">{liveMatch.teamBName}</span>
                    </div>
                    <span className="font-black text-lg text-slate-300">
                      {liveMatch.teamBScore?.runs || 0}/{liveMatch.teamBScore?.wickets || 0}
                      <span className="text-xs font-normal text-slate-400 ml-1">({liveMatch.teamBScore?.overs || 0} ov)</span>
                    </span>
                  </div>
                </div>

                <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800 text-xs text-emerald-300 font-medium">
                  {liveMatch.balls[0]?.commentary || 'Live ball-by-ball scoring active. Click to view full scorecard!'}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Quick Stats Counter Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-slate-800/80 text-center">
          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <div className="text-2xl font-black text-emerald-400">{teams.filter((t) => t.status === 'approved').length}</div>
            <div className="text-[11px] font-bold text-slate-400 uppercase">Approved Teams</div>
          </div>
          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <div className="text-2xl font-black text-amber-400">{players.filter((p) => p.status === 'approved').length}</div>
            <div className="text-[11px] font-bold text-slate-400 uppercase">Registered Players</div>
          </div>
          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <div className="text-2xl font-black text-purple-400">{matches.length}</div>
            <div className="text-[11px] font-bold text-slate-400 uppercase">Matches Managed</div>
          </div>
          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <div className="text-2xl font-black text-teal-400">{tournaments.length}</div>
            <div className="text-[11px] font-bold text-slate-400 uppercase">Tournaments</div>
          </div>
        </div>
      </div>
    </div>
  );
};
