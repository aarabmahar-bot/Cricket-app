import React, { useState } from 'react';
import { useACB } from '../context/ACBContext';
import { Calendar, Search, ShieldCheck, Trophy, User, X } from 'lucide-react';

interface GlobalSearchModalProps {
  onClose: () => void;
  onSelectEntity: (type: 'team' | 'player' | 'match' | 'tournament', id: string) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ onClose, onSelectEntity }) => {
  const { teams, players, matches, tournaments } = useACB();
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();

  const filteredTeams = q
    ? teams.filter((t) => t.name.toLowerCase().includes(q) || t.city.toLowerCase().includes(q))
    : [];

  const filteredPlayers = q
    ? players.filter((p) => p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q) || p.teamName?.toLowerCase().includes(q))
    : [];

  const filteredMatches = q
    ? matches.filter((m) => m.teamAName.toLowerCase().includes(q) || m.teamBName.toLowerCase().includes(q) || m.ground.toLowerCase().includes(q))
    : [];

  const filteredTournaments = q
    ? tournaments.filter((tr) => tr.name.toLowerCase().includes(q) || tr.venue.toLowerCase().includes(q))
    : [];

  const totalResults = filteredTeams.length + filteredPlayers.length + filteredMatches.length + filteredTournaments.length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-start justify-center pt-20 p-4">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden space-y-0 text-slate-100 animate-in fade-in zoom-in-95 duration-150">
        {/* Search Input Bar */}
        <div className="p-4 border-b border-slate-800 flex items-center gap-3 bg-slate-950/80">
          <Search className="w-5 h-5 text-emerald-400 shrink-0" />
          <input
            autoFocus
            type="text"
            placeholder="Search teams, players, live matches, or tournaments..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-base font-semibold text-white outline-none placeholder-slate-500"
          />
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-4 space-y-4 text-xs">
          {!query ? (
            <div className="text-center py-10 text-slate-500">
              Type a name, ground, or team to search across the entire Azad Cricket Board directory.
            </div>
          ) : totalResults === 0 ? (
            <div className="text-center py-10 text-slate-500">
              No matching records found for "{query}".
            </div>
          ) : (
            <>
              {/* Teams */}
              {filteredTeams.length > 0 && (
                <div>
                  <span className="font-extrabold text-[11px] text-emerald-400 uppercase tracking-wider block mb-2 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Teams ({filteredTeams.length})
                  </span>
                  <div className="space-y-1">
                    {filteredTeams.map((t) => (
                      <div
                        key={t.id}
                        onClick={() => {
                          onSelectEntity('team', t.id);
                          onClose();
                        }}
                        className="p-2.5 rounded-xl bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800/60 cursor-pointer flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <img src={t.logoUrl} alt={t.name} className="w-7 h-7 rounded-full object-cover" />
                          <div>
                            <div className="font-bold text-white text-sm">{t.name} ({t.shortName})</div>
                            <div className="text-[11px] text-slate-400">{t.city} | {t.category}</div>
                          </div>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold uppercase">Team</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Players */}
              {filteredPlayers.length > 0 && (
                <div>
                  <span className="font-extrabold text-[11px] text-amber-400 uppercase tracking-wider block mb-2 flex items-center gap-1">
                    <User className="w-3.5 h-3.5" /> Players ({filteredPlayers.length})
                  </span>
                  <div className="space-y-1">
                    {filteredPlayers.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => {
                          onSelectEntity('player', p.id);
                          onClose();
                        }}
                        className="p-2.5 rounded-xl bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800/60 cursor-pointer flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <img src={p.photoUrl} alt={p.name} className="w-7 h-7 rounded-full object-cover" />
                          <div>
                            <div className="font-bold text-white text-sm">{p.name}</div>
                            <div className="text-[11px] text-slate-400">{p.role} | {p.teamName || 'Free Agent'} | {p.runs} Runs / {p.wickets} Wkts</div>
                          </div>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 font-bold uppercase">Player</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Matches */}
              {filteredMatches.length > 0 && (
                <div>
                  <span className="font-extrabold text-[11px] text-purple-400 uppercase tracking-wider block mb-2 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> Matches ({filteredMatches.length})
                  </span>
                  <div className="space-y-1">
                    {filteredMatches.map((m) => (
                      <div
                        key={m.id}
                        onClick={() => {
                          onSelectEntity('match', m.id);
                          onClose();
                        }}
                        className="p-2.5 rounded-xl bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800/60 cursor-pointer flex items-center justify-between"
                      >
                        <div>
                          <div className="font-bold text-white text-sm">{m.teamAName} vs {m.teamBName}</div>
                          <div className="text-[11px] text-slate-400">{m.ground} | {m.date} | Status: <span className="uppercase font-bold text-emerald-400">{m.status}</span></div>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-400 font-bold uppercase">Match</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tournaments */}
              {filteredTournaments.length > 0 && (
                <div>
                  <span className="font-extrabold text-[11px] text-cyan-400 uppercase tracking-wider block mb-2 flex items-center gap-1">
                    <Trophy className="w-3.5 h-3.5" /> Tournaments ({filteredTournaments.length})
                  </span>
                  <div className="space-y-1">
                    {filteredTournaments.map((tr) => (
                      <div
                        key={tr.id}
                        onClick={() => {
                          onSelectEntity('tournament', tr.id);
                          onClose();
                        }}
                        className="p-2.5 rounded-xl bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800/60 cursor-pointer flex items-center justify-between"
                      >
                        <div>
                          <div className="font-bold text-white text-sm">{tr.name}</div>
                          <div className="text-[11px] text-slate-400">{tr.venue} | Format: {tr.format}</div>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-400 font-bold uppercase">Tournament</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
