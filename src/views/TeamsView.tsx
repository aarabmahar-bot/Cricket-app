import React, { useState } from 'react';
import { useACB } from '../context/ACBContext';
import { useAuth } from '../context/AuthContext';
import { Player, Team } from '../types';
import { PlayerProfileModal } from '../components/PlayerProfileModal';
import { TransferRequestModal } from '../components/TransferRequestModal';
import {
  AlertTriangle,
  ArrowRightLeft,
  Building,
  Heart,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';

interface TeamsViewProps {
  onOpenTeamModal: () => void;
}

export const TeamsView: React.FC<TeamsViewProps> = ({ onOpenTeamModal }) => {
  const { teams, players, followTeam, transferRequests, deleteTeam, updateTeam } = useACB();
  const { currentUser } = useAuth();

  const isSuperAdmin =
    currentUser?.role === 'super_admin' ||
    currentUser?.email?.toLowerCase() === 'aarabmahar@gmail.com';

  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [selectedPlayerForProfile, setSelectedPlayerForProfile] = useState<Player | null>(null);
  const [transferringPlayer, setTransferringPlayer] = useState<Player | null>(null);
  const [teamToDelete, setTeamToDelete] = useState<Team | null>(null);

  const approvedTeams = teams.filter((t) => t.status === 'approved');

  const filteredTeams = categoryFilter === 'All'
    ? approvedTeams
    : approvedTeams.filter((t) => t.category === categoryFilter);

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">ACB Registered Cricket Teams</h1>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Explore franchises, squad rosters, captain profiles, player transfers, and Win/Loss standings</p>
        </div>

        <button
          onClick={onOpenTeamModal}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg flex items-center gap-2 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Register New Team
        </button>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-bold">
        {['All', 'T20', 'ODI', 'Test', 'Club', 'Corporate'].map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-3.5 py-1.5 rounded-xl transition-all shrink-0 cursor-pointer ${
              categoryFilter === cat
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Team Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTeams.map((t) => (
          <div
            key={t.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/40 rounded-2xl p-5 shadow-sm dark:shadow-xl space-y-4 transition-all"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={t.logoUrl}
                  alt={t.name}
                  className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shadow"
                />
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">{t.name} ({t.shortName})</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{t.city} | {t.category}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => followTeam(t.id)}
                  className="p-2 bg-slate-50 dark:bg-slate-950 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-xl border border-slate-200 dark:border-slate-800 transition-all flex items-center gap-1 text-[11px] font-bold"
                  title="Follow Team"
                >
                  <Heart className="w-3.5 h-3.5 fill-current text-rose-500" />
                  <span>{t.followersCount}</span>
                </button>

                {isSuperAdmin && (
                  <button
                    onClick={() => setTeamToDelete(t)}
                    title="Delete Team (Super Admin)"
                    className="p-2 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 rounded-xl border border-rose-200 dark:border-rose-900/50 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{t.description}</p>

            <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800/80">
              <div>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-bold uppercase">Captain</span>
                <span className="font-extrabold text-emerald-600 dark:text-emerald-400">{t.captainName || 'Not Set'}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-bold uppercase">Record (W-L)</span>
                <span className="font-extrabold text-slate-900 dark:text-white">{t.wins}W - {t.losses}L</span>
              </div>
            </div>

            <button
              onClick={() => setSelectedTeam(t)}
              className="w-full py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl border border-slate-200 dark:border-slate-700 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Users className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> View Squad Roster ({players.filter(p => p.teamId === t.id && p.status === 'approved').length})
            </button>
          </div>
        ))}
      </div>

      {/* Team Detail Modal */}
      {selectedTeam && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-2xl rounded-2xl p-6 text-slate-900 dark:text-slate-100 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <img src={selectedTeam.logoUrl} alt="" className="w-10 h-10 rounded-xl object-cover border border-slate-700" />
                <div>
                  <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">{selectedTeam.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{selectedTeam.city} | Category: {selectedTeam.category}</p>
                </div>
              </div>
              <button onClick={() => setSelectedTeam(null)} className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-extrabold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                    Official Squad Roster & Players
                  </h4>
                  <span className="text-[11px] text-slate-500">
                    Click any player to view complete career profile or request transfer
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-72 overflow-y-auto bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                  {players
                    .filter((p) => p.teamId === selectedTeam.id && p.status === 'approved')
                    .map((p) => {
                      const hasPending = transferRequests.some((r) => r.playerId === p.id && r.status === 'pending');
                      return (
                        <div
                          key={p.id}
                          onClick={() => setSelectedPlayerForProfile(p)}
                          className="p-2.5 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between cursor-pointer transition-colors group"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img src={p.photoUrl} alt="" className="w-8 h-8 rounded-full object-cover border border-purple-500/40 shrink-0" />
                            <div className="min-w-0">
                              <div className="font-bold text-slate-900 dark:text-white group-hover:text-emerald-500 truncate">
                                {p.name} #{p.jerseyNumber}
                              </div>
                              <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                <span>{p.role}</span>
                                {hasPending && (
                                  <span className="text-[9px] text-purple-400 font-bold px-1 rounded bg-purple-500/10">Transfer Req</span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 text-[11px]">
                              {p.runs}r / {p.wickets}w
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setTransferringPlayer(p);
                              }}
                              className="p-1 rounded bg-purple-500/10 hover:bg-purple-600 text-purple-400 hover:text-white transition-colors"
                              title="Request Transfer"
                            >
                              <ArrowRightLeft className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                onClick={() => setSelectedTeam(null)}
                className="px-5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-white font-bold rounded-xl text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Complete Player Profile Modal */}
      {selectedPlayerForProfile && (
        <PlayerProfileModal
          player={selectedPlayerForProfile}
          onClose={() => setSelectedPlayerForProfile(null)}
        />
      )}

      {/* Transfer Request Modal */}
      {transferringPlayer && (
        <TransferRequestModal
          player={transferringPlayer}
          onClose={() => setTransferringPlayer(null)}
        />
      )}

      {/* Delete Team Confirmation Modal for Super Admin */}
      {teamToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 w-full max-w-md rounded-2xl p-6 text-slate-900 dark:text-slate-100 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
              <div className="p-3 bg-rose-100 dark:bg-rose-950/60 rounded-xl border border-rose-200 dark:border-rose-800/60">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Delete Cricket Team?</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">This action will remove the team from the board.</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
              Are you sure you want to permanently delete <strong>"{teamToDelete.name}"</strong>?
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setTeamToDelete(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deleteTeam(teamToDelete.id);
                  setTeamToDelete(null);
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-black rounded-xl shadow-lg flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete Team
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
