import React, { useState } from 'react';
import { useACB } from '../context/ACBContext';
import { Award, ShieldCheck, Trophy, UserCheck, Zap } from 'lucide-react';

export const RankingsView: React.FC = () => {
  const { players, teams } = useACB();

  const [activeTab, setActiveTab] = useState<'batting' | 'bowling' | 'allrounder' | 'team'>('batting');

  const approvedPlayers = players.filter((p) => p.status === 'approved');

  const topBatters = [...approvedPlayers].sort((a, b) => (a.battingRank || 99) - (b.battingRank || 99));
  const topBowlers = [...approvedPlayers].sort((a, b) => (a.bowlingRank || 99) - (b.bowlingRank || 99));
  const topAllRounders = [...approvedPlayers].sort((a, b) => (a.allRounderRank || 99) - (b.allRounderRank || 99));
  const topTeams = [...teams].filter((t) => t.status === 'approved').sort((a, b) => b.wins - a.wins || b.netRunRate - a.netRunRate);

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <UserCheck className="w-6 h-6 text-amber-400" />
            <h1 className="text-2xl font-black text-white">Official ACB Player & Team Rankings</h1>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">Automated rating index based on runs scored, strike rates, wickets, and economy</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 text-xs font-bold">
        {[
          { id: 'batting', label: 'Batsmen Rankings' },
          { id: 'bowling', label: 'Bowlers Rankings' },
          { id: 'allrounder', label: 'All Rounders' },
          { id: 'team', label: 'Team Standings' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as any)}
            className={`px-4 py-2 rounded-xl transition-all ${
              activeTab === t.id
                ? 'bg-amber-500 text-slate-950 font-black shadow-lg'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Podium Spotlight Card for #1 Rank */}
      {activeTab !== 'team' && (
        approvedPlayers.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl text-center space-y-2">
            <Award className="w-10 h-10 text-amber-500 mx-auto opacity-50" />
            <h3 className="text-white font-extrabold text-sm">No Player Rankings Data</h3>
            <p className="text-xs text-slate-500">Register players and record match scores to generate official player rankings.</p>
          </div>
        ) : (
          <div className="bg-gradient-to-r from-amber-950/60 via-slate-900 to-amber-950/60 border border-amber-500/40 p-6 rounded-2xl shadow-2xl flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-amber-500/20 text-amber-400 font-black text-xl flex items-center justify-center border-2 border-amber-400 shrink-0">
                #1
              </div>
              <div>
                <div className="text-xs font-bold text-amber-400 uppercase tracking-wider">ACB World #1 Rank Leader</div>
                <h2 className="text-xl font-extrabold text-white mt-0.5">
                  {activeTab === 'batting'
                    ? topBatters[0]?.name
                    : activeTab === 'bowling'
                    ? topBowlers[0]?.name
                    : topAllRounders[0]?.name}
                </h2>
                <p className="text-xs text-slate-400">
                  Team: {topBatters[0]?.teamName || 'Free Agent'} | Role: {topBatters[0]?.role}
                </p>
              </div>
            </div>
            <Award className="w-12 h-12 text-amber-400 opacity-60 hidden sm:block" />
          </div>
        )
      )}

      {/* Rankings Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 font-bold uppercase border-b border-slate-800">
              <tr>
                <th className="p-3 text-center">Rank</th>
                <th className="p-3">
                  {activeTab === 'team' ? 'Team' : 'Player'}
                </th>
                <th className="p-3">{activeTab === 'team' ? 'City' : 'Role'}</th>
                <th className="p-3 text-right">
                  {activeTab === 'team' ? 'Wins' : activeTab === 'bowling' ? 'Wickets' : 'Runs'}
                </th>
                <th className="p-3 text-right">
                  {activeTab === 'team' ? 'Net Run Rate' : activeTab === 'bowling' ? 'Economy' : 'Average'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {activeTab === 'batting' &&
                (topBatters.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-slate-500">No batting records available yet.</td>
                  </tr>
                ) : (
                  topBatters.map((p, idx) => (
                    <tr key={p.id} className="hover:bg-slate-800/40">
                      <td className="p-3 text-center font-black text-amber-400">#{idx + 1}</td>
                      <td className="p-3 font-bold text-white flex items-center gap-2">
                        <img src={p.photoUrl} alt="" className="w-6 h-6 rounded-full object-cover" />
                        {p.name}
                      </td>
                      <td className="p-3 text-slate-400">{p.teamName || 'Free Agent'}</td>
                      <td className="p-3 text-right font-black text-emerald-400">{p.runs}</td>
                      <td className="p-3 text-right text-slate-300 font-mono">{p.average}</td>
                    </tr>
                  ))
                ))}

              {activeTab === 'bowling' &&
                (topBowlers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-slate-500">No bowling records available yet.</td>
                  </tr>
                ) : (
                  topBowlers.map((p, idx) => (
                    <tr key={p.id} className="hover:bg-slate-800/40">
                      <td className="p-3 text-center font-black text-amber-400">#{idx + 1}</td>
                      <td className="p-3 font-bold text-white flex items-center gap-2">
                        <img src={p.photoUrl} alt="" className="w-6 h-6 rounded-full object-cover" />
                        {p.name}
                      </td>
                      <td className="p-3 text-slate-400">{p.teamName || 'Free Agent'}</td>
                      <td className="p-3 text-right font-black text-amber-400">{p.wickets}</td>
                      <td className="p-3 text-right text-slate-300 font-mono">{p.economy}</td>
                    </tr>
                  ))
                ))}

              {activeTab === 'allrounder' &&
                (topAllRounders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-slate-500">No all-rounder records available yet.</td>
                  </tr>
                ) : (
                  topAllRounders.map((p, idx) => (
                    <tr key={p.id} className="hover:bg-slate-800/40">
                      <td className="p-3 text-center font-black text-amber-400">#{idx + 1}</td>
                      <td className="p-3 font-bold text-white flex items-center gap-2">
                        <img src={p.photoUrl} alt="" className="w-6 h-6 rounded-full object-cover" />
                        {p.name}
                      </td>
                      <td className="p-3 text-slate-400">{p.teamName || 'Free Agent'}</td>
                      <td className="p-3 text-right font-black text-emerald-400">{p.runs}r / {p.wickets}w</td>
                      <td className="p-3 text-right text-slate-300 font-mono">{p.average} avg</td>
                    </tr>
                  ))
                ))}

              {activeTab === 'team' &&
                (topTeams.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-slate-500">No registered teams found.</td>
                  </tr>
                ) : (
                  topTeams.map((t, idx) => (
                    <tr key={t.id} className="hover:bg-slate-800/40">
                      <td className="p-3 text-center font-black text-emerald-400">#{idx + 1}</td>
                      <td className="p-3 font-bold text-white flex items-center gap-2">
                        <img src={t.logoUrl} alt="" className="w-6 h-6 rounded-full object-cover" />
                        {t.name}
                      </td>
                      <td className="p-3 text-slate-400">{t.city}</td>
                      <td className="p-3 text-right font-black text-emerald-400">{t.wins} W</td>
                      <td className="p-3 text-right text-slate-300 font-mono">{t.netRunRate >= 0 ? `+${t.netRunRate}` : t.netRunRate}</td>
                    </tr>
                  ))
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
