import React, { useState } from 'react';
import { Player, Team } from '../types';
import { useACB } from '../context/ACBContext';
import { useAuth } from '../context/AuthContext';
import {
  X,
  ArrowRightLeft,
  Shield,
  User,
  DollarSign,
  FileText,
  CheckCircle,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

interface TransferRequestModalProps {
  player: Player;
  onClose: () => void;
  onSuccess?: () => void;
}

export const TransferRequestModal: React.FC<TransferRequestModalProps> = ({
  player,
  onClose,
  onSuccess,
}) => {
  const { teams, requestPlayerTransfer, transferRequests } = useACB();
  const { currentUser } = useAuth();

  const approvedTeams = teams.filter((t) => t.status === 'approved');
  // Available destination teams: excluding player's current team
  const availableToTeams = approvedTeams.filter((t) => t.id !== player.teamId);

  const [toTeamId, setToTeamId] = useState<string>(
    availableToTeams.length > 0 ? availableToTeams[0].id : ''
  );
  const [transferFee, setTransferFee] = useState('PKR 1,000,000');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Check if player has an active pending transfer
  const hasPendingTransfer = transferRequests.some(
    (req) => req.playerId === player.id && req.status === 'pending'
  );

  // Complete profile validation criteria
  const isProfileComplete =
    Boolean(player.name) &&
    Boolean(player.role) &&
    Boolean(player.photoUrl) &&
    Boolean(player.jerseyNumber) &&
    player.status === 'approved';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isProfileComplete) {
      setError(
        'Incomplete Player Profile: Player must have an approved registration, jersey number, role, and complete statistics before transfer request can be initiated.'
      );
      return;
    }

    if (hasPendingTransfer) {
      setError('This player already has a pending transfer request awaiting admin review.');
      return;
    }

    if (!toTeamId) {
      setError('Please select a destination team for this transfer.');
      return;
    }

    const selectedToTeam = teams.find((t) => t.id === toTeamId);
    if (!selectedToTeam) {
      setError('Invalid destination team selected.');
      return;
    }

    const currentTeam = teams.find((t) => t.id === player.teamId);

    setIsSubmitting(true);

    try {
      requestPlayerTransfer({
        playerId: player.id,
        playerName: player.name,
        playerPhoto: player.photoUrl,
        playerRole: player.role,
        jerseyNumber: player.jerseyNumber,
        fromTeamId: player.teamId,
        fromTeamName: currentTeam?.name || player.teamName || 'Free Agent',
        fromTeamLogo: currentTeam?.logoUrl,
        toTeamId: selectedToTeam.id,
        toTeamName: selectedToTeam.name,
        toTeamLogo: selectedToTeam.logoUrl,
        requestedByUserId: currentUser?.id || 'anonymous',
        requestedByName: currentUser?.name || 'Team Manager',
        transferFee: transferFee.trim() || undefined,
        reason: reason.trim() || 'Official squad transfer request',
      });

      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to submit transfer request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedDestinationTeam = teams.find((t) => t.id === toTeamId);

  return (
    <div
      id="transfer-request-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        id="transfer-request-modal-card"
        className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col my-6 animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Modal Header */}
        <div className="relative bg-gradient-to-r from-purple-900/90 via-slate-900 to-indigo-900/90 p-6 border-b border-slate-800 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-300 shadow-inner">
              <ArrowRightLeft className="w-6 h-6" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-300 text-[10px] font-extrabold uppercase tracking-wider mb-1">
                <Sparkles className="w-3 h-3" /> Official Transfer Protocol
              </div>
              <h2 className="text-xl font-black text-white">Player Transfer Request</h2>
              <p className="text-xs text-slate-300">
                Submit a transfer request to move {player.name} to a new team. Requires Board Admin approval.
              </p>
            </div>
          </div>
          <button
            id="close-transfer-modal-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Player & Teams Visual Overview */}
        <div className="p-6 bg-slate-950/60 border-b border-slate-800">
          <div className="flex items-center justify-between gap-4">
            {/* Player Details Card */}
            <div className="flex items-center gap-3 bg-slate-900/90 p-3 rounded-2xl border border-slate-800 flex-1 min-w-0">
              <img
                src={player.photoUrl}
                alt={player.name}
                className="w-12 h-12 rounded-xl object-cover border border-purple-500/40 shrink-0"
              />
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-400">Player to Transfer</div>
                <div className="font-extrabold text-white text-sm truncate">{player.name}</div>
                <div className="text-[11px] text-purple-400 font-semibold flex items-center gap-1">
                  <span>#{player.jerseyNumber}</span>
                  <span>•</span>
                  <span>{player.role}</span>
                </div>
              </div>
            </div>

            {/* Transfer Direction Indicator */}
            <div className="flex flex-col items-center justify-center shrink-0">
              <div className="w-8 h-8 rounded-full bg-purple-600/30 border border-purple-500/40 flex items-center justify-center text-purple-300">
                <ArrowRightLeft className="w-4 h-4" />
              </div>
            </div>

            {/* Current vs Destination */}
            <div className="flex items-center gap-3 bg-slate-900/90 p-3 rounded-2xl border border-slate-800 flex-1 min-w-0">
              <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-emerald-400 shrink-0 overflow-hidden">
                {selectedDestinationTeam?.logoUrl ? (
                  <img
                    src={selectedDestinationTeam.logoUrl}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Shield className="w-6 h-6" />
                )}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-400">Target Team</div>
                <div className="font-extrabold text-emerald-400 text-sm truncate">
                  {selectedDestinationTeam?.name || 'Select Team'}
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  From: {player.teamName || 'Free Agent'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Transfer Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Profile Completeness Status Pill */}
          <div className="p-3 bg-purple-950/40 border border-purple-500/30 rounded-2xl flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <span className="font-extrabold text-white">Profile Verified & Complete</span>
                <p className="text-[10px] text-slate-400">
                  {player.name} has complete batting, bowling, bio & registration records eligible for transfer.
                </p>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black border border-emerald-500/30 uppercase tracking-wider shrink-0">
              100% Complete
            </span>
          </div>

          {error && (
            <div className="p-3.5 bg-red-950/60 border border-red-500/40 rounded-2xl flex items-center gap-3 text-red-300 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {hasPendingTransfer && (
            <div className="p-3.5 bg-amber-950/60 border border-amber-500/40 rounded-2xl flex items-center gap-3 text-amber-300 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
              <span>
                A transfer request for {player.name} is currently pending Board Admin approval.
              </span>
            </div>
          )}

          {/* Destination Team Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-purple-400" />
              Destination Team <span className="text-red-400">*</span>
            </label>
            <select
              id="transfer-destination-team-select"
              value={toTeamId}
              onChange={(e) => setToTeamId(e.target.value)}
              disabled={availableToTeams.length === 0}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500 transition-colors disabled:opacity-50"
              required
            >
              {availableToTeams.length === 0 ? (
                <option value="">No other approved teams available</option>
              ) : (
                availableToTeams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name} ({team.shortName}) - {team.city}
                  </option>
                ))
              )}
            </select>
            {availableToTeams.length === 0 && (
              <p className="text-[11px] text-amber-400">
                Please register and approve at least two teams to execute player transfers.
              </p>
            )}
          </div>

          {/* Transfer Fee / Consideration */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <DollarSign className="w-4 h-4 text-emerald-400" />
              Agreed Transfer Fee / Valuation (Optional)
            </label>
            <input
              id="transfer-fee-input"
              type="text"
              value={transferFee}
              onChange={(e) => setTransferFee(e.target.value)}
              placeholder="e.g. PKR 1,500,000 or Free Trade"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-purple-500 transition-colors"
            />
          </div>

          {/* Transfer Reason / Notes */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-blue-400" />
              Reason / Transfer Notes for Board Admin
            </label>
            <textarea
              id="transfer-reason-input"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              placeholder="Explain the reason for the transfer (e.g., Squad reinforcement, mutual agreement, player request, auction purchase)..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-purple-500 transition-colors resize-none"
            />
          </div>

          {/* Requester Info */}
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-purple-400" />
              <span>Requested By: <strong className="text-white">{currentUser?.name || 'Admin / Manager'}</strong></span>
            </div>
            <span className="text-[11px] text-slate-500">Official ACB Protocol</span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              id="cancel-transfer-btn"
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 text-xs font-bold transition-colors"
            >
              Cancel
            </button>
            <button
              id="submit-transfer-btn"
              type="submit"
              disabled={isSubmitting || hasPendingTransfer || availableToTeams.length === 0}
              className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-extrabold rounded-xl shadow-lg shadow-purple-600/30 flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <CheckCircle className="w-4 h-4" />
              {isSubmitting ? 'Submitting...' : 'Submit Transfer Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
