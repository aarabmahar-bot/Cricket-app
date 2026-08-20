import React, { useState } from 'react';
import { useACB } from '../context/ACBContext';
import { useAuth } from '../context/AuthContext';
import { Player } from '../types';
import { PlayerProfileModal } from '../components/PlayerProfileModal';
import { TransferRequestModal } from '../components/TransferRequestModal';
import {
  AlertTriangle,
  ArrowRightLeft,
  Award,
  CheckCircle2,
  Filter,
  Plus,
  Search,
  Shield,
  ShieldAlert,
  Sparkles,
  Trash2,
  TrendingUp,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-react';

interface PlayersViewProps {
  onOpenPlayerModal: () => void;
}

export const PlayersView: React.FC<PlayersViewProps> = ({ onOpenPlayerModal }) => {
  const { players, transferRequests, deletePlayer } = useACB();
  const { currentUser } = useAuth();

  const isSuperAdmin =
    currentUser?.role === 'super_admin' ||
    currentUser?.email?.toLowerCase() === 'aarabmahar@gmail.com';

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [transferringPlayer, setTransferringPlayer] = useState<Player | null>(null);
  const [playerToDelete, setPlayerToDelete] = useState<Player | null>(null);

  const approvedPlayers = players.filter((p) => p.status === 'approved');

  const filteredPlayers = approvedPlayers.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.teamName?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'All' || p.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              Registered Players & Career Statistics
            </h1>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Explore complete verified player profiles, career history, transfer market, and stats rankings
          </p>
        </div>

        <button
          onClick={onOpenPlayerModal}
          className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg flex items-center gap-2 transition-all cursor-pointer"
        >
          <UserPlus className="w-4 h-4" /> Register New Player
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none">
        <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-950 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            placeholder="Search player name or team..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent text-xs text-slate-900 dark:text-white outline-none w-full placeholder:text-slate-400"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-bold">
          {['All', 'Batsman', 'Bowler', 'All Rounder', 'Wicket Keeper'].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-xl transition-all shrink-0 cursor-pointer ${
                roleFilter === r
                  ? 'bg-amber-500 text-slate-950 font-black shadow-sm'
                  : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Players Directory Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {filteredPlayers.map((p) => {
          const hasPendingTransfer = transferRequests.some(
            (r) => r.playerId === p.id && r.status === 'pending'
          );

          return (
            <div
              key={p.id}
              onClick={() => setSelectedPlayer(p)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-500/50 hover:shadow-lg rounded-2xl p-4 shadow-sm dark:shadow-xl space-y-3 cursor-pointer transition-all group relative flex flex-col justify-between"
            >
              {hasPendingTransfer && (
                <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-400 text-[9px] font-black uppercase tracking-wider flex items-center gap-1">
                  <ArrowRightLeft className="w-2.5 h-2.5" /> Transfer Pending
                </span>
              )}

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="relative shrink-0">
                    <img
                      src={p.photoUrl}
                      alt={p.name}
                      className="w-12 h-12 rounded-full object-cover border-2 border-amber-500/40 group-hover:scale-105 transition-transform"
                    />
                    <span className="absolute -bottom-1 -right-1 bg-amber-500 text-slate-950 font-extrabold text-[9px] px-1.5 py-0.2 rounded-full border border-slate-900">
                      #{p.jerseyNumber}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-300 truncate">
                      {p.name}
                    </h3>
                    <span className="text-[11px] text-amber-600 dark:text-amber-400 font-bold block">
                      {p.role}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate block">
                      {p.teamName || 'Free Agent'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-center font-medium">
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block text-[9px] uppercase font-bold">
                      Runs
                    </span>
                    <span className="font-black text-emerald-600 dark:text-emerald-400 text-xs">
                      {p.runs}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block text-[9px] uppercase font-bold">
                      Wickets
                    </span>
                    <span className="font-black text-amber-600 dark:text-amber-400 text-xs">
                      {p.wickets}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block text-[9px] uppercase font-bold">
                      Avg
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {p.average.toFixed(1)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block text-[9px] uppercase font-bold">
                      SR
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {p.strikeRate.toFixed(1)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800/80">
                <span className="text-[10px] font-extrabold text-amber-600 dark:text-amber-400 group-hover:underline">
                  View Full Profile →
                </span>
                
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setTransferringPlayer(p);
                    }}
                    className="px-2.5 py-1 bg-purple-600/10 hover:bg-purple-600 text-purple-400 hover:text-white rounded-lg text-[10px] font-bold flex items-center gap-1 border border-purple-500/20 transition-colors cursor-pointer"
                    title="Request Player Transfer"
                  >
                    <ArrowRightLeft className="w-3 h-3" /> Transfer
                  </button>

                  {isSuperAdmin && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setPlayerToDelete(p);
                      }}
                      className="p-1 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 rounded-lg border border-rose-200 dark:border-rose-900/50 transition-colors cursor-pointer"
                      title="Delete Player (Super Admin)"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Comprehensive Player Career Stats & Bio Profile Modal */}
      {selectedPlayer && (
        <PlayerProfileModal
          player={selectedPlayer}
          onClose={() => setSelectedPlayer(null)}
        />
      )}

      {/* Quick Transfer Request Modal */}
      {transferringPlayer && (
        <TransferRequestModal
          player={transferringPlayer}
          onClose={() => setTransferringPlayer(null)}
        />
      )}

      {/* Delete Player Confirmation Modal for Super Admin */}
      {playerToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 w-full max-w-md rounded-2xl p-6 text-slate-900 dark:text-slate-100 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
              <div className="p-3 bg-rose-100 dark:bg-rose-950/60 rounded-xl border border-rose-200 dark:border-rose-800/60">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Delete Player Record?</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">This action will delete career stats and profile.</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
              Are you sure you want to permanently delete player <strong>"{playerToDelete.name}"</strong> (#{playerToDelete.jerseyNumber} - {playerToDelete.teamName || 'Free Agent'})?
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setPlayerToDelete(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deletePlayer(playerToDelete.id);
                  setPlayerToDelete(null);
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-black rounded-xl shadow-lg flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete Player
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
