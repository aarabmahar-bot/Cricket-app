import React from 'react';
import { useACB } from '../context/ACBContext';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  ShieldAlert,
  ShieldCheck,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';

export const DashboardView: React.FC = () => {
  const { teams, players, matches, tournaments, notifications } = useACB();

  const totalTeams = teams.length;
  const approvedTeams = teams.filter((t) => t.status === 'approved').length;
  const pendingTeams = teams.filter((t) => t.status === 'pending').length;

  const totalPlayers = players.length;
  const approvedPlayers = players.filter((p) => p.status === 'approved').length;
  const pendingPlayers = players.filter((p) => p.status === 'pending').length;

  const totalMatches = matches.length;
  const liveMatches = matches.filter((m) => m.status === 'live').length;
  const pendingMatches = matches.filter((m) => m.status === 'pending_approval').length;

  // Chart Data Preparation
  const teamWinData = teams
    .filter((t) => t.status === 'approved')
    .map((t) => ({
      name: t.shortName,
      wins: t.wins,
      losses: t.losses,
      nrr: t.netRunRate,
    }));

  const roleDistribution = [
    { name: 'Batsmen', count: players.filter((p) => p.role === 'Batsman').length, color: '#10b981' },
    { name: 'Bowlers', count: players.filter((p) => p.role === 'Bowler').length, color: '#f59e0b' },
    { name: 'All Rounders', count: players.filter((p) => p.role === 'All Rounder').length, color: '#a855f7' },
    { name: 'Wicket Keepers', count: players.filter((p) => p.role === 'Wicket Keeper').length, color: '#38bdf8' },
  ];

  const topRankedPlayers = [...players].sort((a, b) => b.runs - a.runs).slice(0, 5);

  return (
    <div className="space-y-8 pb-12">
      {/* Title Header */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <LayoutDashboard className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">ACB Analytics & Management Dashboard</h1>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Real-time system overview, database records, and approval state</p>
        </div>
      </div>

      {/* Analytics KPI Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 rounded-2xl shadow-sm dark:shadow-xl">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1">
            <span className="text-[10px] font-bold uppercase">Total Teams</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">{totalTeams}</div>
          <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">{approvedTeams} Approved</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 rounded-2xl shadow-sm dark:shadow-xl">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1">
            <span className="text-[10px] font-bold uppercase">Total Players</span>
            <Users className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">{totalPlayers}</div>
          <div className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">{approvedPlayers} Active</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 rounded-2xl shadow-sm dark:shadow-xl">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1">
            <span className="text-[10px] font-bold uppercase">Matches</span>
            <Calendar className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">{totalMatches}</div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">Total Fixtures</div>
        </div>

        <div className="bg-rose-50 dark:bg-slate-900 border border-rose-200 dark:border-rose-500/30 p-3.5 rounded-2xl shadow-sm dark:shadow-xl dark:bg-rose-950/20">
          <div className="flex items-center justify-between text-rose-600 dark:text-rose-400 mb-1">
            <span className="text-[10px] font-bold uppercase">Live Matches</span>
            <Zap className="w-4 h-4 text-rose-500 animate-pulse" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">{liveMatches}</div>
          <div className="text-[10px] text-rose-600 dark:text-rose-400 font-semibold">Ball-by-Ball</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 rounded-2xl shadow-sm dark:shadow-xl">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1">
            <span className="text-[10px] font-bold uppercase">Tournaments</span>
            <Trophy className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">{tournaments.length}</div>
          <div className="text-[10px] text-cyan-600 dark:text-cyan-400 font-semibold">Active Leagues</div>
        </div>

        <div className="bg-amber-50 dark:bg-slate-900 border border-amber-200 dark:border-amber-500/30 p-3.5 rounded-2xl shadow-sm dark:shadow-xl dark:bg-amber-950/20">
          <div className="flex items-center justify-between text-amber-600 dark:text-amber-400 mb-1">
            <span className="text-[10px] font-bold uppercase">Pending</span>
            <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">{pendingTeams + pendingPlayers + pendingMatches}</div>
          <div className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">Needs Approval</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 rounded-2xl shadow-sm dark:shadow-xl col-span-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1">
            <span className="text-[10px] font-bold uppercase">Top Batter</span>
            <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="font-extrabold text-slate-900 dark:text-white text-sm truncate">{topRankedPlayers[0]?.name || 'N/A'}</div>
          <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">{topRankedPlayers[0]?.runs || 0} Runs | Avg: {topRankedPlayers[0]?.average || 0}</div>
        </div>
      </div>

      {/* Recharts Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Team Wins Comparison (8 cols) */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm dark:shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <span className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Team Win/Loss Analytics
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">Wins vs Losses</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={teamWinData}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff', borderRadius: '12px', fontSize: '12px' }}
                />
                <Bar dataKey="wins" fill="#10b981" name="Wins" radius={[4, 4, 0, 0]} />
                <Bar dataKey="losses" fill="#f43f5e" name="Losses" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Player Role Breakdown Pie Chart (4 cols) */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm dark:shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <span className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-600 dark:text-amber-400" /> Squad Roles
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">Distribution</span>
          </div>

          <div className="h-52 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={roleDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="count"
                >
                  {roleDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff', borderRadius: '12px', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            {roleDistribution.map((item) => (
              <div key={item.name} className="flex items-center gap-2 bg-slate-50 dark:bg-slate-950 p-2 rounded-lg border border-slate-200 dark:border-slate-800">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                <span className="text-slate-700 dark:text-slate-300">{item.name}: <strong>{item.count}</strong></span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Players Table & Recent Notifications Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Top Player Rankings Table */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm dark:shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <span className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" /> Top Ranked Player Leaders
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">ACB Rating Index</span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 font-bold uppercase border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-2.5">Player</th>
                  <th className="p-2.5">Role</th>
                  <th className="p-2.5 text-right">Runs</th>
                  <th className="p-2.5 text-right">Wkts</th>
                  <th className="p-2.5 text-right">Avg</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium text-slate-800 dark:text-slate-200">
                {topRankedPlayers.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="p-2.5 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <img src={p.photoUrl} alt="" className="w-6 h-6 rounded-full object-cover" />
                      {p.name}
                    </td>
                    <td className="p-2.5 text-slate-500 dark:text-slate-400 text-[11px]">{p.role}</td>
                    <td className="p-2.5 text-right font-black text-emerald-600 dark:text-emerald-400">{p.runs}</td>
                    <td className="p-2.5 text-right font-bold text-amber-600 dark:text-amber-400">{p.wickets}</td>
                    <td className="p-2.5 text-right text-slate-600 dark:text-slate-300 font-mono">{p.average}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* System Activity & Notifications Feed */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm dark:shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <span className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-600 dark:text-cyan-400" /> System Activity Log
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">Realtime Audit</span>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {notifications.slice(0, 5).map((n) => (
              <div key={n.id} className="bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
                <div className="font-bold text-slate-900 dark:text-white flex items-center justify-between">
                  <span>{n.title}</span>
                  <span className="text-[9px] text-slate-400 dark:text-slate-500 font-mono">
                    {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{n.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
