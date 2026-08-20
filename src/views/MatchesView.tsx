import React, { useEffect, useState } from 'react';
import { useACB } from '../context/ACBContext';
import { useAuth } from '../context/AuthContext';
import { canUserScoreMatch } from '../lib/permissions';
import { Match } from '../types';
import { LiveScoringConsole } from '../components/LiveScoringConsole';
import { MatchScorecardView } from '../components/MatchScorecardView';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Plus,
  RotateCcw,
  ShieldAlert,
  Trash2,
  Trophy,
  Zap,
} from 'lucide-react';

interface MatchesViewProps {
  onOpenMatchModal: () => void;
  selectedMatchId?: string;
}

export const MatchesView: React.FC<MatchesViewProps> = ({ onOpenMatchModal, selectedMatchId }) => {
  const { matches, teams, deleteMatch, resetMatchScore, updateMatch, approveMatch, rejectMatch } = useACB();
  const { currentUser } = useAuth();

  const isSuperAdmin =
    currentUser?.role === 'super_admin' ||
    currentUser?.email?.toLowerCase() === 'aarabmahar@gmail.com';

  const [filter, setFilter] = useState<'all' | 'live' | 'upcoming' | 'completed'>('all');
  const [activeScoringMatchId, setActiveScoringMatchId] = useState<string | null>(null);
  const [activeScorecardMatchId, setActiveScorecardMatchId] = useState<string | null>(() => selectedMatchId || null);
  const [matchToDelete, setMatchToDelete] = useState<Match | null>(null);

  useEffect(() => {
    if (selectedMatchId) {
      setActiveScorecardMatchId(selectedMatchId);
      setActiveScoringMatchId(null);
    }
  }, [selectedMatchId]);

  const activeScoringMatch = matches.find((m) => m.id === activeScoringMatchId) || null;
  const activeScorecardMatch = matches.find((m) => m.id === activeScorecardMatchId) || null;

  const handleStartScoring = (matchToScore: Match) => {
    setActiveScorecardMatchId(null);
    setActiveScoringMatchId(matchToScore.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenScorecard = (matchToView: Match) => {
    setActiveScoringMatchId(null);
    setActiveScorecardMatchId(matchToView.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const liveMatches = matches.filter((m) => m.status === 'live');
  const upcomingMatches = matches.filter((m) => m.status === 'upcoming');
  const completedMatches = matches.filter((m) => m.status === 'completed');

  const filteredMatches = matches.filter((m) => {
    if (filter === 'live') return m.status === 'live';
    if (filter === 'upcoming') return m.status === 'upcoming';
    if (filter === 'completed') return m.status === 'completed';
    return m.status !== 'pending_approval';
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Active Live Scoring Console Drawer if launched */}
      {activeScoringMatch && (
        <LiveScoringConsole
          match={activeScoringMatch}
          onClose={() => setActiveScoringMatchId(null)}
        />
      )}

      {/* Active Scorecard View if opened */}
      {activeScorecardMatch && (
        <div className="space-y-3 animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-3 rounded-xl">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-black">
              <Trophy className="w-4 h-4" />
              <span>Official Scorecard: {activeScorecardMatch.teamAName} vs {activeScorecardMatch.teamBName}</span>
            </div>
            <button
              onClick={() => setActiveScorecardMatchId(null)}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 font-bold rounded-lg transition-all"
            >
              Close Scorecard
            </button>
          </div>
          <MatchScorecardView match={activeScorecardMatch} />
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Zap className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">Live Matches & Official Fixtures</h1>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Live scoreboards, fast result submissions to Azad Cricket Board, and official match archives
          </p>
        </div>

        <button
          onClick={onOpenMatchModal}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg flex items-center gap-2 transition-all"
        >
          <Plus className="w-4 h-4" /> Schedule Match Fixture
        </button>
      </div>

      {/* Filter Tabs with Counter Badges */}
      <div className="flex items-center gap-2 overflow-x-auto text-xs font-bold pb-1">
        {[
          { id: 'all', label: 'All Matches', count: matches.length },
          { id: 'live', label: 'Live Scoring', count: liveMatches.length },
          { id: 'upcoming', label: 'Upcoming', count: upcomingMatches.length },
          { id: 'completed', label: 'Completed', count: completedMatches.length },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setFilter(t.id as any)}
            className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-2 shrink-0 ${
              filter === t.id
                ? 'bg-emerald-600 text-white shadow-md font-black'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
            }`}
          >
            <span>{t.label}</span>
            <span
              className={`px-1.5 py-0.5 text-[10px] rounded-full font-mono ${
                filter === t.id
                  ? 'bg-emerald-800 text-white'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {/* Matches Grid */}
      {filteredMatches.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
          <Calendar className="w-10 h-10 mx-auto text-slate-400 opacity-60" />
          <h3 className="font-extrabold text-sm text-slate-800 dark:text-white">No matches found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Is category mein abhi koi match majood nahi hai. Schedule match fixture par click karein.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMatches.map((m) => (
            <div
              key={m.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/40 rounded-2xl p-5 shadow-sm dark:shadow-xl space-y-4 transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded font-black uppercase text-[10px] ${
                        m.status === 'live'
                          ? 'bg-rose-600 text-white animate-pulse'
                          : m.status === 'completed'
                          ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                          : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {m.status.replace('_', ' ')}
                    </span>
                    {isSuperAdmin && (
                      <select
                        value={m.status}
                        onChange={(e) => updateMatch(m.id, { status: e.target.value as any })}
                        className="bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-[10px] rounded px-1.5 py-0.5 font-bold cursor-pointer"
                      >
                        <option value="upcoming">Upcoming</option>
                        <option value="live">Live</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="pending_approval">Pending</option>
                      </select>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-500 dark:text-slate-400 truncate max-w-[100px] text-right">
                      {m.ground}
                    </span>
                    {isSuperAdmin && (
                      <div className="flex items-center gap-1 pl-1 border-l border-slate-200 dark:border-slate-800">
                        <button
                          onClick={() => resetMatchScore(m.id)}
                          title="Reset Match Score to 0 (Super Admin)"
                          className="p-1 text-amber-500 hover:bg-amber-500/10 rounded cursor-pointer transition-colors"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setMatchToDelete(m)}
                          title="Delete Match (Super Admin)"
                          className="p-1 text-rose-500 hover:bg-rose-500/10 rounded cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Team Scores */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={m.teamALogo}
                        alt=""
                        className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                      />
                      <span className="font-extrabold text-sm text-slate-900 dark:text-white truncate max-w-[120px]">
                        {m.teamAName}
                      </span>
                    </div>
                    <span className="font-black text-base text-emerald-600 dark:text-emerald-400">
                      {m.teamAScore?.runs || 0}/{m.teamAScore?.wickets || 0}
                      <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ml-1">
                        ({m.teamAScore?.overs || 0} ov)
                      </span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={m.teamBLogo}
                        alt=""
                        className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                      />
                      <span className="font-extrabold text-sm text-slate-700 dark:text-slate-300 truncate max-w-[120px]">
                        {m.teamBName}
                      </span>
                    </div>
                    <span className="font-black text-base text-slate-700 dark:text-slate-300">
                      {m.teamBScore?.runs || 0}/{m.teamBScore?.wickets || 0}
                      <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ml-1">
                        ({m.teamBScore?.overs || 0} ov)
                      </span>
                    </span>
                  </div>
                </div>

                {/* Result or Match Info note */}
                <div className="bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 font-medium">
                  {m.result ? (
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1.5">
                      <Trophy className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      {m.result}
                    </span>
                  ) : (
                    <span>{m.date} | {m.time} ({m.matchType})</span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80">
                {canUserScoreMatch(m, currentUser, teams) ? (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleStartScoring(m)}
                      className="py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5" /> {m.status === 'completed' ? 'Edit / Result' : 'Score Live'}
                    </button>

                    <button
                      onClick={() => handleOpenScorecard(m)}
                      className="py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl border border-slate-200 dark:border-slate-700 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Trophy className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> Scorecard
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => handleOpenScorecard(m)}
                    className="w-full py-2.5 bg-gradient-to-r from-blue-900 to-indigo-900 hover:from-blue-800 hover:to-indigo-800 text-white font-bold text-xs rounded-xl shadow transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Trophy className="w-3.5 h-3.5 text-amber-400" /> View Official Live Scorecard
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Match Confirmation Modal for Super Admin */}
      {matchToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-900/60 w-full max-w-md rounded-2xl p-6 text-slate-100 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="p-3 bg-rose-950/60 rounded-xl border border-rose-800/60">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-white">Delete Match Fixture?</h3>
                <p className="text-xs text-slate-400">This action cannot be undone.</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-3 rounded-xl border border-slate-800">
              Are you sure you want to permanently delete match <strong>"{matchToDelete.teamAName} vs {matchToDelete.teamBName}"</strong> ({matchToDelete.date})?
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setMatchToDelete(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deleteMatch(matchToDelete.id);
                  setMatchToDelete(null);
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-black rounded-xl shadow-lg flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete Match
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
