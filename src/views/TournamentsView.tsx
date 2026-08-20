import React, { useState } from 'react';
import { useACB } from '../context/ACBContext';
import { useAuth } from '../context/AuthContext';
import { Tournament } from '../types';
import { PointsTableView } from '../components/PointsTableView';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Edit2,
  Layers,
  Plus,
  ShieldAlert,
  Trash2,
  Trophy,
  Users,
  X,
} from 'lucide-react';

interface TournamentsViewProps {
  onOpenTournamentModal: () => void;
}

export const TournamentsView: React.FC<TournamentsViewProps> = ({ onOpenTournamentModal }) => {
  const { tournaments, deleteTournament, updateTournament } = useACB();
  const { currentUser } = useAuth();

  const isSuperAdmin =
    currentUser?.role === 'super_admin' ||
    currentUser?.email?.toLowerCase() === 'aarabmahar@gmail.com';

  const [selectedTournament, setSelectedTournament] = useState<Tournament | undefined>(tournaments[0]);
  const [tournamentToDelete, setTournamentToDelete] = useState<Tournament | null>(null);
  const [editingTournament, setEditingTournament] = useState<Tournament | null>(null);

  const handleDeleteConfirm = () => {
    if (tournamentToDelete) {
      deleteTournament(tournamentToDelete.id);
      if (selectedTournament?.id === tournamentToDelete.id) {
        setSelectedTournament(tournaments.find((t) => t.id !== tournamentToDelete.id));
      }
      setTournamentToDelete(null);
    }
  };

  const handleStatusChange = (id: string, newStatus: 'upcoming' | 'ongoing' | 'completed') => {
    updateTournament(id, { status: newStatus });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-purple-400" />
            <h1 className="text-2xl font-black text-white">Tournaments & League Standings</h1>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Automated tournament points table, Net Run Rate (NRR), and league fixtures
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isSuperAdmin && (
            <span className="px-3 py-1 bg-purple-950/80 border border-purple-500/50 text-purple-300 font-extrabold text-[11px] rounded-xl flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-purple-400" /> Super Admin Control Active
            </span>
          )}
          <button
            onClick={onOpenTournamentModal}
            className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg flex items-center gap-2 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Create Tournament
          </button>
        </div>
      </div>

      {/* Tournaments Grid */}
      {tournaments.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 space-y-3">
          <Trophy className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-base font-extrabold text-white">No Tournaments Registered</h3>
          <p className="text-xs">Create your first tournament to start organizing matches and points tables.</p>
          <button
            onClick={onOpenTournamentModal}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl"
          >
            Create Tournament Now
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tournaments.map((tr) => (
            <div
              key={tr.id}
              onClick={() => setSelectedTournament(tr)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-3 relative group ${
                selectedTournament?.id === tr.id
                  ? 'bg-purple-950/40 border-purple-500/60 shadow-xl'
                  : 'bg-slate-900 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <img
                    src={tr.logoUrl}
                    alt=""
                    className="w-12 h-12 rounded-xl object-cover border border-slate-700 shrink-0"
                  />
                  <div>
                    <h3 className="font-extrabold text-sm text-white group-hover:text-purple-300 transition-colors">
                      {tr.name}
                    </h3>
                    <p className="text-[11px] text-slate-400">{tr.venue}</p>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {tr.startDate} - {tr.endDate}
                    </span>
                  </div>
                </div>

                {/* Super Admin Quick Actions */}
                {isSuperAdmin && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center gap-1 shrink-0 bg-slate-950/80 p-1 rounded-xl border border-slate-800"
                  >
                    <button
                      onClick={() => setTournamentToDelete(tr)}
                      title="Delete Tournament (Super Admin)"
                      className="p-1.5 text-rose-400 hover:bg-rose-950/60 hover:text-rose-300 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Status and details */}
              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800 text-slate-300">
                <span>Teams: <strong className="text-white">{tr.teamsCount}</strong></span>
                
                {isSuperAdmin ? (
                  <select
                    value={tr.status}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => handleStatusChange(tr.id, e.target.value as any)}
                    className="bg-slate-950 border border-purple-500/40 text-purple-300 font-bold rounded-lg px-2 py-0.5 text-[10px] uppercase cursor-pointer"
                  >
                    <option value="upcoming">UPCOMING</option>
                    <option value="ongoing">ONGOING</option>
                    <option value="completed">COMPLETED</option>
                  </select>
                ) : (
                  <span className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                    tr.status === 'ongoing' ? 'bg-emerald-500/20 text-emerald-300' :
                    tr.status === 'completed' ? 'bg-blue-500/20 text-blue-300' :
                    'bg-purple-500/20 text-purple-300'
                  }`}>
                    {tr.status}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Selected Tournament Points Table */}
      {selectedTournament && (
        <div className="mt-6">
          <PointsTableView tournamentId={selectedTournament.id} />
        </div>
      )}

      {/* Delete Confirmation Modal for Super Admin */}
      {tournamentToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-900/60 w-full max-w-md rounded-2xl p-6 text-slate-100 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="p-3 bg-rose-950/60 rounded-xl border border-rose-800/60">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-white">Delete Tournament?</h3>
                <p className="text-xs text-slate-400">This action cannot be undone.</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-3 rounded-xl border border-slate-800">
              Are you sure you want to permanently delete <strong>"{tournamentToDelete.name}"</strong>? All associated fixture references will be unlinked.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setTournamentToDelete(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-black rounded-xl shadow-lg flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete Tournament
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
