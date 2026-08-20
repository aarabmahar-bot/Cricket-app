import React, { useState } from 'react';
import { useACB } from '../context/ACBContext';
import { useAuth } from '../context/AuthContext';
import { MatchType, TossDecision } from '../types';
import { Calendar, X } from 'lucide-react';

interface MatchFormModalProps {
  onClose: () => void;
}

export const MatchFormModal: React.FC<MatchFormModalProps> = ({ onClose }) => {
  const { addMatch, teams, tournaments } = useACB();
  const { currentUser } = useAuth();

  const approvedTeams = teams.filter((t) => t.status === 'approved');

  const [teamAId, setTeamAId] = useState(approvedTeams[0]?.id || '');
  const [teamBId, setTeamBId] = useState(approvedTeams[1]?.id || '');
  const [ground, setGround] = useState('Muzaffarabad Cricket Stadium');
  const [date, setDate] = useState('2026-08-05');
  const [time, setTime] = useState('18:00 PST');
  const [overs, setOvers] = useState(20);
  const [matchType, setMatchType] = useState<MatchType>('T20');
  const [tournamentId, setTournamentId] = useState('');
  const [umpires, setUmpires] = useState('Aleem Dar, Ahsan Raza');
  const [scorers, setScorers] = useState('Tariq Mahmood');
  const [tossDecision, setTossDecision] = useState<TossDecision>('Bat');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamAId || !teamBId || teamAId === teamBId) return;

    const teamA = approvedTeams.find((t) => t.id === teamAId);
    const teamB = approvedTeams.find((t) => t.id === teamBId);
    const tournament = tournaments.find((tr) => tr.id === tournamentId);

    if (!teamA || !teamB) return;

    addMatch({
      teamAId: teamA.id,
      teamAName: teamA.name,
      teamALogo: teamA.logoUrl,
      teamBId: teamB.id,
      teamBName: teamB.name,
      teamBLogo: teamB.logoUrl,
      ground,
      date,
      time,
      overs: Number(overs),
      matchType,
      tournamentId: tournamentId || undefined,
      tournamentName: tournament?.name || undefined,
      umpires: umpires.split(',').map((u) => u.trim()),
      scorers: scorers.split(',').map((s) => s.trim()),
      tossWinnerId: teamA.id,
      tossWinnerName: teamA.name,
      tossDecision,
      createdByUserId: currentUser?.id || 'usr_anon',
      createdBy: currentUser?.name || currentUser?.email || 'Match Scheduler',
      creatorEmail: currentUser?.email || undefined,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-2xl p-6 text-slate-100 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-400" />
            <h3 className="font-extrabold text-lg text-white">Create Match Fixture</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-300 block mb-1">Team A *</label>
              <select
                value={teamAId}
                onChange={(e) => setTeamAId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-emerald-500"
              >
                {approvedTeams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.shortName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-300 block mb-1">Team B *</label>
              <select
                value={teamBId}
                onChange={(e) => setTeamBId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-emerald-500"
              >
                {approvedTeams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.shortName})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-300 block mb-1">Ground / Venue *</label>
              <input
                required
                type="text"
                value={ground}
                onChange={(e) => setGround(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="font-bold text-slate-300 block mb-1">Tournament (Optional)</label>
              <select
                value={tournamentId}
                onChange={(e) => setTournamentId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-emerald-500"
              >
                <option value="">Friendly / Standalone Match</option>
                {tournaments.map((tr) => (
                  <option key={tr.id} value={tr.id}>
                    {tr.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-bold text-slate-300 block mb-1">Date *</label>
              <input
                required
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="font-bold text-slate-300 block mb-1">Time *</label>
              <input
                required
                type="text"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="font-bold text-slate-300 block mb-1">Overs Limit *</label>
              <input
                required
                type="number"
                value={overs}
                onChange={(e) => setOvers(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-300 block mb-1">Match Format *</label>
              <select
                value={matchType}
                onChange={(e) => setMatchType(e.target.value as MatchType)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-emerald-500"
              >
                <option value="T20">T20 (20 Overs)</option>
                <option value="ODI">50 Overs ODI</option>
                <option value="10-Over">T10 (10 Overs)</option>
                <option value="Friendly">Friendly Match</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-300 block mb-1">Toss Decision</label>
              <select
                value={tossDecision}
                onChange={(e) => setTossDecision(e.target.value as TossDecision)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Bat">Bat First</option>
                <option value="Bowl">Bowl First</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-300 block mb-1">Umpires (comma separated)</label>
            <input
              type="text"
              value={umpires}
              onChange={(e) => setUmpires(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-white font-bold shadow-lg"
            >
              Schedule Match
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
