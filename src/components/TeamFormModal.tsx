import React, { useState } from 'react';
import { useACB } from '../context/ACBContext';
import { useAuth } from '../context/AuthContext';
import { CategoryType } from '../types';
import { AlertCircle, Building, ShieldCheck, X } from 'lucide-react';

interface TeamFormModalProps {
  onClose: () => void;
}

export const TeamFormModal: React.FC<TeamFormModalProps> = ({ onClose }) => {
  const { addTeam, teams } = useACB();
  const { currentUser } = useAuth();

  const [name, setName] = useState('');
  const [shortName, setShortName] = useState('');
  const [logoUrl, setLogoUrl] = useState('https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=300&q=80');
  const [city, setCity] = useState('');
  const [category, setCategory] = useState<CategoryType>('T20');
  const [captainName, setCaptainName] = useState('');
  const [viceCaptainName, setViceCaptainName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const trimmedName = name.trim().toLowerCase();
  const trimmedShort = shortName.trim().toLowerCase();

  const existingTeam = teams.find(
    (t) =>
      t.name.trim().toLowerCase() === trimmedName ||
      (trimmedShort && t.shortName.trim().toLowerCase() === trimmedShort)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name || !city || !contactNumber) return;

    if (existingTeam) {
      setError(`Azad Cricket Board par "${existingTeam.name}" name ki team pehle se registered hai. Barah-e-karam koi dosra unique team name chunein.`);
      return;
    }

    const success = addTeam({
      name: name.trim(),
      shortName: (shortName || name.slice(0, 3)).trim().toUpperCase(),
      logoUrl,
      city: city.trim(),
      category,
      captainName: captainName.trim(),
      viceCaptainName: viceCaptainName.trim(),
      contactNumber: contactNumber.trim(),
      description: description.trim(),
      ownerId: currentUser?.id || 'usr_anon',
    });

    if (success) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-2xl p-6 text-slate-100 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h3 className="font-extrabold text-lg text-white">Register New Cricket Team</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 bg-red-950/70 border border-red-500/50 rounded-xl flex items-center gap-2.5 text-red-300 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {name && existingTeam && !error && (
          <div className="p-2.5 bg-amber-950/60 border border-amber-500/40 rounded-xl flex items-center gap-2 text-amber-300 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
            <span>Yeh team name ({existingTeam.name}) pehle se registered hai! Duplicate team add nahi ho sakti.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-300 block mb-1">Team Name *</label>
              <input
                required
                type="text"
                placeholder="e.g. Azad Eagles"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="font-bold text-slate-300 block mb-1">Short Code *</label>
              <input
                required
                type="text"
                placeholder="e.g. KEA"
                value={shortName}
                onChange={(e) => setShortName(e.target.value.toUpperCase())}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-emerald-500 uppercase"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-300 block mb-1">City / Region *</label>
              <input
                required
                type="text"
                placeholder="e.g. Muzaffarabad"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="font-bold text-slate-300 block mb-1">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryType)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-emerald-500"
              >
                <option value="T20">T20 Franchise</option>
                <option value="ODI">50-Over ODI</option>
                <option value="Test">First Class / Test</option>
                <option value="Club">Club Cricket</option>
                <option value="Corporate">Corporate / League</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-300 block mb-1">Captain Name</label>
              <input
                type="text"
                placeholder="e.g. Sardar Farooq"
                value={captainName}
                onChange={(e) => setCaptainName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="font-bold text-slate-300 block mb-1">Vice Captain Name</label>
              <input
                type="text"
                placeholder="e.g. Kashif Mehmood"
                value={viceCaptainName}
                onChange={(e) => setViceCaptainName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-300 block mb-1">Contact Mobile Number *</label>
            <input
              required
              type="text"
              placeholder="+92 300 1234567"
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="font-bold text-slate-300 block mb-1">Logo URL / Photo</label>
            <input
              type="url"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="font-bold text-slate-300 block mb-1">Team Overview & Description</label>
            <textarea
              rows={3}
              placeholder="Brief description of the squad, squad history, or home ground..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="pt-2 text-[11px] text-amber-400">
            * Note: Team will require official Admin approval before appearing on public boards.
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
              Submit Registration
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
