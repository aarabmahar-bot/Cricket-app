import React, { useState } from 'react';
import { useACB } from '../context/ACBContext';
import { useAuth } from '../context/AuthContext';
import { Trophy, X } from 'lucide-react';

interface TournamentFormModalProps {
  onClose: () => void;
}

export const TournamentFormModal: React.FC<TournamentFormModalProps> = ({ onClose }) => {
  const { addTournament, teams } = useACB();
  const { currentUser } = useAuth();

  const [name, setName] = useState('');
  const [logoUrl, setLogoUrl] = useState('https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=300&q=80');
  const [bannerUrl, setBannerUrl] = useState('https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1200&q=80');
  const [entryFee, setEntryFee] = useState(25000);
  const [startDate, setStartDate] = useState('2026-08-10');
  const [endDate, setEndDate] = useState('2026-08-25');
  const [venue, setVenue] = useState('Muzaffarabad Cricket Stadium');
  const [format, setFormat] = useState<'League' | 'Knockout' | 'League + Knockout'>('League + Knockout');
  const [selectedTeamIds, setSelectedTeamIds] = useState<string[]>([]);

  const approvedTeams = teams.filter((t) => t.status === 'approved');

  const toggleTeam = (id: string) => {
    setSelectedTeamIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !venue) return;

    addTournament({
      name,
      logoUrl,
      bannerUrl,
      entryFee: Number(entryFee),
      startDate,
      endDate,
      venue,
      format,
      teamsCount: selectedTeamIds.length,
      teamIds: selectedTeamIds,
      status: 'Upcoming',
      createdByUserId: currentUser?.id || 'usr_anon',
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-2xl p-6 text-slate-100 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h3 className="font-extrabold text-lg text-white">Create New Tournament</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="font-bold text-slate-300 block mb-1">Tournament Title *</label>
            <input
              required
              type="text"
              placeholder="e.g. ACB Premier Cup 2026"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-300 block mb-1">Entry Fee (PKR) *</label>
              <input
                required
                type="number"
                value={entryFee}
                onChange={(e) => setEntryFee(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="font-bold text-slate-300 block mb-1">Format *</label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-emerald-500"
              >
                <option value="League + Knockout">League + Knockout</option>
                <option value="League">Round Robin League</option>
                <option value="Knockout">Direct Knockout</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-300 block mb-1">Start Date *</label>
              <input
                required
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="font-bold text-slate-300 block mb-1">End Date *</label>
              <input
                required
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-300 block mb-1">Primary Venue / Ground *</label>
            <input
              required
              type="text"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="font-bold text-slate-300 block mb-1">Select Participating Teams</label>
            <div className="grid grid-cols-2 gap-2 max-h-36 overflow-y-auto bg-slate-950 p-2.5 rounded-lg border border-slate-800">
              {approvedTeams.map((t) => (
                <label key={t.id} className="flex items-center gap-2 text-slate-300 cursor-pointer p-1 hover:bg-slate-900 rounded">
                  <input
                    type="checkbox"
                    checked={selectedTeamIds.includes(t.id)}
                    onChange={() => toggleTeam(t.id)}
                    className="accent-emerald-500 rounded"
                  />
                  <span>{t.name}</span>
                </label>
              ))}
            </div>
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
              Publish Tournament
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
