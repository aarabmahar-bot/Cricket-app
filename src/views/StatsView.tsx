import React from 'react';
import { useACB } from '../context/ACBContext';
import { exportPlayerStatsExcel } from '../lib/exportUtils';
import { Award, Download, Trophy, Zap } from 'lucide-react';

export const StatsView: React.FC = () => {
  const { players } = useACB();

  const approved = players.filter((p) => p.status === 'approved');

  const topRunScorers = [...approved].sort((a, b) => b.runs - a.runs);
  const topWicketTakers = [...approved].sort((a, b) => b.wickets - a.wickets);
  const topStrikeRates = [...approved].sort((a, b) => b.strikeRate - a.strikeRate);
  const topSixHitters = [...approved].sort((a, b) => b.sixes - a.sixes);

  return (
    <div className="space-y-8 pb-12">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-400" />
            <h1 className="text-2xl font-black text-white">ACB Career Records & Lifetime Statistics</h1>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">Comprehensive career metrics across all approved matches</p>
        </div>

        <button
          onClick={() => exportPlayerStatsExcel(approved)}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg flex items-center gap-2 transition-all"
        >
          <Download className="w-4 h-4" /> Export Complete Stats (Excel)
        </button>
      </div>

      {/* Leaderboard Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Most Career Runs */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-extrabold text-sm text-emerald-400 uppercase tracking-wider">Most Career Runs</span>
            <span className="text-xs text-slate-400">Total Runs</span>
          </div>
          <div className="space-y-2">
            {topRunScorers.slice(0, 5).map((p, idx) => (
              <div key={p.id} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="font-black text-emerald-400 w-4">#{idx + 1}</span>
                  <img src={p.photoUrl} alt="" className="w-7 h-7 rounded-full object-cover" />
                  <div>
                    <div className="font-bold text-white">{p.name}</div>
                    <div className="text-[10px] text-slate-400">{p.teamName || 'Free Agent'}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-black text-emerald-400 text-sm">{p.runs} runs</div>
                  <div className="text-[10px] text-slate-400">Avg: {p.average} | SR: {p.strikeRate}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Most Career Wickets */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-extrabold text-sm text-amber-400 uppercase tracking-wider">Most Career Wickets</span>
            <span className="text-xs text-slate-400">Total Wkts</span>
          </div>
          <div className="space-y-2">
            {topWicketTakers.slice(0, 5).map((p, idx) => (
              <div key={p.id} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="font-black text-amber-400 w-4">#{idx + 1}</span>
                  <img src={p.photoUrl} alt="" className="w-7 h-7 rounded-full object-cover" />
                  <div>
                    <div className="font-bold text-white">{p.name}</div>
                    <div className="text-[10px] text-slate-400">{p.teamName || 'Free Agent'}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-black text-amber-400 text-sm">{p.wickets} wkts</div>
                  <div className="text-[10px] text-slate-400">Econ: {p.economy} | Avg: {p.bowlingAverage}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Highest Strike Rate */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-extrabold text-sm text-purple-400 uppercase tracking-wider">Highest Strike Rate</span>
            <span className="text-xs text-slate-400">Batting SR</span>
          </div>
          <div className="space-y-2">
            {topStrikeRates.slice(0, 5).map((p, idx) => (
              <div key={p.id} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="font-black text-purple-400 w-4">#{idx + 1}</span>
                  <img src={p.photoUrl} alt="" className="w-7 h-7 rounded-full object-cover" />
                  <div>
                    <div className="font-bold text-white">{p.name}</div>
                    <div className="text-[10px] text-slate-400">{p.teamName || 'Free Agent'}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-black text-purple-400 text-sm">{p.strikeRate} SR</div>
                  <div className="text-[10px] text-slate-400">{p.runs} runs scored</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Most Sixes */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-extrabold text-sm text-teal-400 uppercase tracking-wider">Most Sixes Hit</span>
            <span className="text-xs text-slate-400">Total 6s</span>
          </div>
          <div className="space-y-2">
            {topSixHitters.slice(0, 5).map((p, idx) => (
              <div key={p.id} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="font-black text-teal-400 w-4">#{idx + 1}</span>
                  <img src={p.photoUrl} alt="" className="w-7 h-7 rounded-full object-cover" />
                  <div>
                    <div className="font-bold text-white">{p.name}</div>
                    <div className="text-[10px] text-slate-400">{p.teamName || 'Free Agent'}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-black text-teal-400 text-sm">{p.sixes} Sixes</div>
                  <div className="text-[10px] text-slate-400">{p.fours} Fours</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
