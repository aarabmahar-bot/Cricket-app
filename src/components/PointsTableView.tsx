import React from 'react';
import { useACB } from '../context/ACBContext';
import { calculatePointsTable } from '../lib/pointsTableEngine';
import { exportPointsTableExcel } from '../lib/exportUtils';
import { Download, Table, Trophy } from 'lucide-react';

interface PointsTableViewProps {
  tournamentId: string;
}

export const PointsTableView: React.FC<PointsTableViewProps> = ({ tournamentId }) => {
  const { matches, teams, tournaments } = useACB();

  const tournament = tournaments.find((t) => t.id === tournamentId) || { name: 'Tournament Standings' };
  const pointsTable = calculatePointsTable(tournamentId, matches, teams);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 text-slate-100 shadow-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-400" />
          <h3 className="font-extrabold text-lg text-white">
            {tournament.name} - Points Table & Standings
          </h3>
        </div>

        <button
          onClick={() => exportPointsTableExcel(tournament.name, pointsTable)}
          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow transition-all"
        >
          <Download className="w-3.5 h-3.5" /> EXPORT EXCEL
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-slate-400 font-bold uppercase border-b border-slate-800">
            <tr>
              <th className="p-3 text-center">Pos</th>
              <th className="p-3">Team</th>
              <th className="p-3 text-center">P</th>
              <th className="p-3 text-center text-emerald-400">W</th>
              <th className="p-3 text-center text-rose-400">L</th>
              <th className="p-3 text-center">T</th>
              <th className="p-3 text-center font-black text-amber-400">PTS</th>
              <th className="p-3 text-right">NRR</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-medium">
            {pointsTable.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-6 text-center text-slate-500">
                  No completed matches recorded yet for this tournament.
                </td>
              </tr>
            ) : (
              pointsTable.map((e, idx) => (
                <tr
                  key={e.teamId}
                  className={`hover:bg-slate-800/40 ${
                    idx < 2 ? 'bg-emerald-950/20' : ''
                  }`}
                >
                  <td className="p-3 text-center font-black text-slate-400">{idx + 1}</td>
                  <td className="p-3 font-bold text-slate-100 flex items-center gap-2">
                    <img
                      src={e.teamLogo}
                      alt={e.teamName}
                      className="w-5 h-5 rounded-full object-cover border border-slate-700"
                    />
                    {e.teamName}
                    {idx < 2 && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 font-bold">
                        Q
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-center text-slate-300 font-semibold">{e.played}</td>
                  <td className="p-3 text-center font-bold text-emerald-400">{e.won}</td>
                  <td className="p-3 text-center text-rose-400">{e.lost}</td>
                  <td className="p-3 text-center text-slate-400">{e.tied}</td>
                  <td className="p-3 text-center font-black text-amber-400 text-sm">{e.points}</td>
                  <td className={`p-3 text-right font-mono font-bold ${e.netRunRate >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {e.netRunRate >= 0 ? `+${e.netRunRate}` : e.netRunRate}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="text-[11px] text-slate-500 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
        Top 2 teams qualify for Tournament Final. NRR calculated automatically after every approved match.
      </div>
    </div>
  );
};
