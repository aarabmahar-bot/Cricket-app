import React, { useState } from 'react';
import { Player, TransferRequest } from '../types';
import { useACB } from '../context/ACBContext';
import { useAuth } from '../context/AuthContext';
import { TransferRequestModal } from './TransferRequestModal';
import {
  X,
  Trophy,
  Shield,
  ArrowRightLeft,
  Calendar,
  Phone,
  MapPin,
  Flame,
  Award,
  TrendingUp,
  User,
  Activity,
  CheckCircle2,
  Clock,
  Share2,
  Printer,
  Sparkles,
  Zap,
} from 'lucide-react';

interface PlayerProfileModalProps {
  player: Player;
  onClose: () => void;
}

export const PlayerProfileModal: React.FC<PlayerProfileModalProps> = ({
  player,
  onClose,
}) => {
  const { teams, transferRequests, showToast } = useACB();
  const { isSuperAdmin } = useAuth();

  const [activeTab, setActiveTab] = useState<'overview' | 'batting' | 'bowling' | 'bio' | 'transfers'>('overview');
  const [showTransferModal, setShowTransferModal] = useState(false);

  const playerTeam = teams.find((t) => t.id === player.teamId);

  // Transfers involving this player
  const playerTransfers = transferRequests.filter((t) => t.playerId === player.id);
  const pendingTransfer = playerTransfers.find((t) => t.status === 'pending');

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    showToast('Link Copied', `Shareable link for ${player.name} profile copied to clipboard!`, 'success');
  };

  const handlePrint = () => {
    window.print();
  };

  const boundaryRuns = player.fours * 4 + player.sixes * 6;
  const boundaryPercent = player.runs > 0 ? ((boundaryRuns / player.runs) * 100).toFixed(1) : '0.0';

  return (
    <>
      <div
        id="player-profile-modal-overlay"
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <div
          id="player-profile-card"
          className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] my-4 animate-in fade-in zoom-in-95 duration-200"
        >
          {/* Header Banner */}
          <div className="relative bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 p-6 sm:p-8 border-b border-slate-800 shrink-0">
            {/* Background Glow */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
              <div className="flex items-center gap-4 sm:gap-6">
                {/* Avatar with Jersey Number Badge */}
                <div className="relative shrink-0">
                  <img
                    src={player.photoUrl}
                    alt={player.name}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl sm:rounded-3xl object-cover border-2 border-purple-500/50 shadow-2xl"
                  />
                  <span className="absolute -bottom-2 -right-2 bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black text-xs sm:text-sm px-2.5 py-0.5 rounded-full shadow-lg border border-amber-300">
                    #{player.jerseyNumber}
                  </span>
                </div>

                {/* Name & Primary Role */}
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-300 text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-purple-400" />
                      {player.role}
                    </span>

                    {player.status === 'approved' ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-[11px] font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> ACB Official Player
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 text-[11px] font-bold flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Registration Pending
                      </span>
                    )}

                    {pendingTransfer && (
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 text-[11px] font-bold flex items-center gap-1 animate-pulse">
                        <ArrowRightLeft className="w-3 h-3 text-indigo-400" /> Transfer Pending ({pendingTransfer.toTeamName})
                      </span>
                    )}
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight truncate">
                    {player.name}
                  </h1>

                  {/* Team & Specs */}
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 font-medium pt-0.5">
                    <div className="flex items-center gap-1.5 text-emerald-400 font-bold bg-slate-950/60 px-2.5 py-1 rounded-lg border border-slate-800">
                      <Shield className="w-3.5 h-3.5" />
                      <span>{playerTeam ? `${playerTeam.name} (${playerTeam.shortName})` : player.teamName || 'Free Agent'}</span>
                    </div>

                    <span className="text-slate-400">
                      {player.battingStyle} • {player.bowlingStyle !== 'None' ? player.bowlingStyle : 'Pure Batter'}
                    </span>

                    <span className="text-slate-400">
                      Age: {player.age} yrs
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
                <button
                  id="request-transfer-from-profile-btn"
                  onClick={() => setShowTransferModal(true)}
                  className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-lg shadow-purple-600/30 transition-all cursor-pointer"
                >
                  <ArrowRightLeft className="w-4 h-4" />
                  <span>Request Transfer</span>
                </button>

                <button
                  id="share-player-profile-btn"
                  onClick={handleShare}
                  title="Share Player Link"
                  className="p-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl border border-slate-700 transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                </button>

                <button
                  id="print-player-profile-btn"
                  onClick={handlePrint}
                  title="Print Player Card"
                  className="p-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl border border-slate-700 transition-colors"
                >
                  <Printer className="w-4 h-4" />
                </button>

                <button
                  id="close-player-profile-modal-btn"
                  onClick={onClose}
                  className="p-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl border border-slate-700 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Quick Career Highlights Metric Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2 p-4 bg-slate-950/80 border-b border-slate-800 text-center shrink-0">
            <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800/80">
              <div className="text-[10px] uppercase font-bold text-slate-400">Matches</div>
              <div className="text-lg font-black text-white mt-0.5">{player.matches}</div>
            </div>
            <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800/80">
              <div className="text-[10px] uppercase font-bold text-slate-400">Runs</div>
              <div className="text-lg font-black text-purple-400 mt-0.5">{player.runs}</div>
            </div>
            <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800/80">
              <div className="text-[10px] uppercase font-bold text-slate-400">Highest</div>
              <div className="text-lg font-black text-white mt-0.5">
                {player.highestScore}{player.isHighestNotOut ? '*' : ''}
              </div>
            </div>
            <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800/80">
              <div className="text-[10px] uppercase font-bold text-slate-400">Average</div>
              <div className="text-lg font-black text-amber-400 mt-0.5">{player.average.toFixed(2)}</div>
            </div>
            <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800/80">
              <div className="text-[10px] uppercase font-bold text-slate-400">Strike Rate</div>
              <div className="text-lg font-black text-emerald-400 mt-0.5">{player.strikeRate.toFixed(2)}</div>
            </div>
            <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800/80">
              <div className="text-[10px] uppercase font-bold text-slate-400">Wickets</div>
              <div className="text-lg font-black text-blue-400 mt-0.5">{player.wickets}</div>
            </div>
            <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800/80 col-span-2 sm:col-span-1">
              <div className="text-[10px] uppercase font-bold text-slate-400">Economy</div>
              <div className="text-lg font-black text-indigo-400 mt-0.5">{player.economy.toFixed(2)}</div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto px-6 pt-4 border-b border-slate-800 bg-slate-900 shrink-0">
            {[
              { id: 'overview', label: 'Career Overview', icon: Trophy },
              { id: 'batting', label: 'Batting Stats', icon: Flame },
              { id: 'bowling', label: 'Bowling Stats', icon: Zap },
              { id: 'transfers', label: `Transfers & Teams (${playerTransfers.length})`, icon: ArrowRightLeft },
              { id: 'bio', label: 'Personal Details & Bio', icon: User },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}-btn`}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-4 py-2.5 rounded-t-xl text-xs font-bold flex items-center gap-2 shrink-0 border-b-2 transition-all cursor-pointer ${
                    activeTab === tab.id
                      ? 'border-purple-500 text-purple-400 bg-slate-800/60'
                      : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Modal Scrollable Content Area */}
          <div className="p-6 overflow-y-auto space-y-6 flex-1">
            {/* TAB 1: OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Official Board Rankings Card */}
                <div className="bg-gradient-to-r from-purple-900/30 via-slate-950 to-indigo-900/30 p-5 rounded-2xl border border-purple-500/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-purple-400" /> ACB Official Regional Rankings
                    </span>
                    <span className="text-[11px] text-slate-400">Updated after each match</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-slate-900/90 p-3.5 rounded-xl border border-slate-800 flex items-center justify-between">
                      <div>
                        <div className="text-xs text-slate-400 font-semibold">Batting Rank</div>
                        <div className="text-xl font-black text-amber-400 mt-0.5">
                          {player.battingRank ? `#${player.battingRank}` : 'Unranked'}
                        </div>
                      </div>
                      <Trophy className="w-6 h-6 text-amber-400/60" />
                    </div>

                    <div className="bg-slate-900/90 p-3.5 rounded-xl border border-slate-800 flex items-center justify-between">
                      <div>
                        <div className="text-xs text-slate-400 font-semibold">Bowling Rank</div>
                        <div className="text-xl font-black text-blue-400 mt-0.5">
                          {player.bowlingRank ? `#${player.bowlingRank}` : 'Unranked'}
                        </div>
                      </div>
                      <Zap className="w-6 h-6 text-blue-400/60" />
                    </div>

                    <div className="bg-slate-900/90 p-3.5 rounded-xl border border-slate-800 flex items-center justify-between">
                      <div>
                        <div className="text-xs text-slate-400 font-semibold">All-Rounder Rank</div>
                        <div className="text-xl font-black text-emerald-400 mt-0.5">
                          {player.allRounderRank ? `#${player.allRounderRank}` : 'Unranked'}
                        </div>
                      </div>
                      <Activity className="w-6 h-6 text-emerald-400/60" />
                    </div>
                  </div>
                </div>

                {/* Key Metrics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Batting Highlights Box */}
                  <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-xs font-bold text-slate-300 flex items-center gap-2">
                        <Flame className="w-4 h-4 text-purple-400" /> Batting Milestones
                      </span>
                      <span className="text-[11px] text-purple-400 font-semibold">{player.innings} Innings Played</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="bg-slate-900 p-3 rounded-xl border border-slate-800/80">
                        <span className="text-slate-400 block">Centuries (100s)</span>
                        <span className="text-lg font-black text-white">{player.hundreds}</span>
                      </div>
                      <div className="bg-slate-900 p-3 rounded-xl border border-slate-800/80">
                        <span className="text-slate-400 block">Half Centuries (50s)</span>
                        <span className="text-lg font-black text-white">{player.fifties}</span>
                      </div>
                      <div className="bg-slate-900 p-3 rounded-xl border border-slate-800/80">
                        <span className="text-slate-400 block">Boundaries (4s / 6s)</span>
                        <span className="text-lg font-black text-emerald-400">{player.fours} / {player.sixes}</span>
                      </div>
                      <div className="bg-slate-900 p-3 rounded-xl border border-slate-800/80">
                        <span className="text-slate-400 block">Boundary Run %</span>
                        <span className="text-lg font-black text-amber-400">{boundaryPercent}%</span>
                      </div>
                    </div>
                  </div>

                  {/* Bowling & Fielding Highlights Box */}
                  <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-xs font-bold text-slate-300 flex items-center gap-2">
                        <Zap className="w-4 h-4 text-blue-400" /> Bowling & Fielding Record
                      </span>
                      <span className="text-[11px] text-blue-400 font-semibold">{player.oversBowled} Overs Bowled</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="bg-slate-900 p-3 rounded-xl border border-slate-800/80">
                        <span className="text-slate-400 block">Best Bowling Figures</span>
                        <span className="text-lg font-black text-white">
                          {player.bestBowlingWickets > 0 ? `${player.bestBowlingWickets}/${player.bestBowlingRuns}` : 'N/A'}
                        </span>
                      </div>
                      <div className="bg-slate-900 p-3 rounded-xl border border-slate-800/80">
                        <span className="text-slate-400 block">Catches Taken</span>
                        <span className="text-lg font-black text-white">{player.catches}</span>
                      </div>
                      <div className="bg-slate-900 p-3 rounded-xl border border-slate-800/80">
                        <span className="text-slate-400 block">Stumpings</span>
                        <span className="text-lg font-black text-white">{player.stumpings}</span>
                      </div>
                      <div className="bg-slate-900 p-3 rounded-xl border border-slate-800/80">
                        <span className="text-slate-400 block">Run Outs Effected</span>
                        <span className="text-lg font-black text-white">{player.runOuts}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: BATTING STATS */}
            {activeTab === 'batting' && (
              <div className="space-y-5">
                <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div>
                      <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                        <Flame className="w-4 h-4 text-purple-400" /> Complete Batting Record
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">Detailed statistical analysis across all official ACB matches</p>
                    </div>
                    <span className="px-3 py-1 bg-purple-500/20 text-purple-300 font-extrabold text-xs rounded-xl border border-purple-500/30">
                      Strike Rate: {player.strikeRate.toFixed(2)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                      <span className="text-xs text-slate-400 block">Total Matches</span>
                      <span className="text-xl font-black text-white mt-1 block">{player.matches}</span>
                    </div>

                    <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                      <span className="text-xs text-slate-400 block">Innings Batted</span>
                      <span className="text-xl font-black text-white mt-1 block">{player.innings}</span>
                    </div>

                    <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                      <span className="text-xs text-slate-400 block">Total Career Runs</span>
                      <span className="text-xl font-black text-purple-400 mt-1 block">{player.runs}</span>
                    </div>

                    <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                      <span className="text-xs text-slate-400 block">Balls Faced</span>
                      <span className="text-xl font-black text-white mt-1 block">{player.ballsFaced}</span>
                    </div>

                    <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                      <span className="text-xs text-slate-400 block">Batting Average</span>
                      <span className="text-xl font-black text-amber-400 mt-1 block">{player.average.toFixed(2)}</span>
                    </div>

                    <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                      <span className="text-xs text-slate-400 block">Highest Score</span>
                      <span className="text-xl font-black text-white mt-1 block">
                        {player.highestScore}{player.isHighestNotOut ? '*' : ''}
                      </span>
                    </div>

                    <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                      <span className="text-xs text-slate-400 block">Centuries (100s)</span>
                      <span className="text-xl font-black text-emerald-400 mt-1 block">{player.hundreds}</span>
                    </div>

                    <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                      <span className="text-xs text-slate-400 block">Half Centuries (50s)</span>
                      <span className="text-xl font-black text-emerald-400 mt-1 block">{player.fifties}</span>
                    </div>

                    <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                      <span className="text-xs text-slate-400 block">Fours (4s)</span>
                      <span className="text-xl font-black text-blue-400 mt-1 block">{player.fours}</span>
                    </div>

                    <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                      <span className="text-xs text-slate-400 block">Sixes (6s)</span>
                      <span className="text-xl font-black text-indigo-400 mt-1 block">{player.sixes}</span>
                    </div>

                    <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                      <span className="text-xs text-slate-400 block">Ducks (0s)</span>
                      <span className="text-xl font-black text-red-400 mt-1 block">{player.ducks}</span>
                    </div>

                    <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                      <span className="text-xs text-slate-400 block">Boundary Runs</span>
                      <span className="text-xl font-black text-amber-400 mt-1 block">{boundaryRuns} ({boundaryPercent}%)</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: BOWLING STATS */}
            {activeTab === 'bowling' && (
              <div className="space-y-5">
                <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div>
                      <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                        <Zap className="w-4 h-4 text-blue-400" /> Complete Bowling & Fielding Record
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">Bowling figures and fielding dismissals</p>
                    </div>
                    <span className="px-3 py-1 bg-blue-500/20 text-blue-300 font-extrabold text-xs rounded-xl border border-blue-500/30">
                      Style: {player.bowlingStyle}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                      <span className="text-xs text-slate-400 block">Total Wickets</span>
                      <span className="text-xl font-black text-blue-400 mt-1 block">{player.wickets}</span>
                    </div>

                    <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                      <span className="text-xs text-slate-400 block">Overs Bowled</span>
                      <span className="text-xl font-black text-white mt-1 block">{player.oversBowled}</span>
                    </div>

                    <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                      <span className="text-xs text-slate-400 block">Runs Conceded</span>
                      <span className="text-xl font-black text-white mt-1 block">{player.runsConceded}</span>
                    </div>

                    <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                      <span className="text-xs text-slate-400 block">Economy Rate</span>
                      <span className="text-xl font-black text-indigo-400 mt-1 block">{player.economy.toFixed(2)}</span>
                    </div>

                    <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                      <span className="text-xs text-slate-400 block">Bowling Average</span>
                      <span className="text-xl font-black text-amber-400 mt-1 block">{player.bowlingAverage.toFixed(2)}</span>
                    </div>

                    <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                      <span className="text-xs text-slate-400 block">Maiden Overs</span>
                      <span className="text-xl font-black text-white mt-1 block">{player.maidens}</span>
                    </div>

                    <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                      <span className="text-xs text-slate-400 block">Best Bowling Figures</span>
                      <span className="text-xl font-black text-emerald-400 mt-1 block">
                        {player.bestBowlingWickets > 0 ? `${player.bestBowlingWickets}/${player.bestBowlingRuns}` : 'N/A'}
                      </span>
                    </div>

                    <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                      <span className="text-xs text-slate-400 block">Catches Taken</span>
                      <span className="text-xl font-black text-white mt-1 block">{player.catches}</span>
                    </div>

                    <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                      <span className="text-xs text-slate-400 block">Stumpings</span>
                      <span className="text-xl font-black text-white mt-1 block">{player.stumpings}</span>
                    </div>

                    <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800">
                      <span className="text-xs text-slate-400 block">Run Outs</span>
                      <span className="text-xl font-black text-white mt-1 block">{player.runOuts}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: TRANSFERS & TEAMS */}
            {activeTab === 'transfers' && (
              <div className="space-y-5">
                {/* Transfer Action Banner */}
                <div className="bg-gradient-to-r from-purple-900/40 to-indigo-900/40 p-5 rounded-2xl border border-purple-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                      <ArrowRightLeft className="w-4 h-4 text-purple-400" /> Squad Transfer Portal
                    </h3>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Request to transfer {player.name} to another registered ACB franchise. Requires Board Admin verification.
                    </p>
                  </div>
                  <button
                    id="initiate-transfer-action-btn"
                    onClick={() => setShowTransferModal(true)}
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl shadow-lg transition-all flex items-center gap-2 shrink-0 cursor-pointer"
                  >
                    <ArrowRightLeft className="w-4 h-4" />
                    <span>Submit Transfer Request</span>
                  </button>
                </div>

                {/* Current Club & History Timeline */}
                <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                  <h4 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                    Current Club & Transfer History
                  </h4>

                  {/* Active Club Card */}
                  <div className="bg-slate-900 p-4 rounded-xl border border-emerald-500/30 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-black text-sm">
                        <Shield className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs font-extrabold text-white">
                          {playerTeam?.name || player.teamName || 'Free Agent'}
                        </div>
                        <div className="text-[11px] text-emerald-400 font-semibold">Active Registered Franchise</div>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-extrabold border border-emerald-500/40">
                      CURRENT SQUAD
                    </span>
                  </div>

                  {/* Transfer Records */}
                  {playerTransfers.length === 0 ? (
                    <div className="text-center py-6 text-slate-500 text-xs">
                      No transfer requests logged for this player yet.
                    </div>
                  ) : (
                    <div className="space-y-3 pt-2">
                      {playerTransfers.map((req) => (
                        <div
                          key={req.id}
                          className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 text-xs font-extrabold text-white">
                              <span className="text-slate-400">{req.fromTeamName || 'Free Agent'}</span>
                              <ArrowRightLeft className="w-3.5 h-3.5 text-purple-400" />
                              <span className="text-emerald-400">{req.toTeamName}</span>
                            </div>

                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wide border ${
                                req.status === 'approved'
                                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                                  : req.status === 'rejected'
                                  ? 'bg-red-500/20 text-red-400 border-red-500/40'
                                  : 'bg-amber-500/20 text-amber-400 border-amber-500/40 animate-pulse'
                              }`}
                            >
                              {req.status}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                            <div>
                              <span>Requested by: <strong className="text-slate-300">{req.requestedByName}</strong></span>
                              {req.transferFee && <span> • Fee: <strong className="text-amber-300">{req.transferFee}</strong></span>}
                            </div>
                            <span>{new Date(req.requestDate).toLocaleDateString()}</span>
                          </div>

                          {req.reason && (
                            <p className="text-xs text-slate-300 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
                              Note: {req.reason}
                            </p>
                          )}

                          {req.reviewDate && (
                            <div className="text-[10px] text-slate-500 flex items-center justify-between border-t border-slate-800/60 pt-1.5">
                              <span>Reviewed by: {req.reviewedByAdminName || 'ACB Admin'}</span>
                              <span>{new Date(req.reviewDate).toLocaleDateString()}</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 5: PERSONAL BIO & CONTACTS */}
            {activeTab === 'bio' && (
              <div className="space-y-5">
                <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                  <div className="border-b border-slate-800 pb-2">
                    <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                      <User className="w-4 h-4 text-purple-400" /> Player Profile & Identity Details
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">Official registration and personal profile data</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-1">
                      <span className="text-slate-400 flex items-center gap-1.5 font-semibold">
                        <Calendar className="w-3.5 h-3.5 text-purple-400" /> Date of Birth & Age
                      </span>
                      <div className="font-extrabold text-white text-sm">
                        {player.dob} ({player.age} Years Old)
                      </div>
                    </div>

                    <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-1">
                      <span className="text-slate-400 flex items-center gap-1.5 font-semibold">
                        <Phone className="w-3.5 h-3.5 text-emerald-400" /> Contact Mobile Number
                      </span>
                      <div className="font-extrabold text-white text-sm">
                        {player.mobileNumber || 'Not Provided'}
                      </div>
                    </div>

                    <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-1">
                      <span className="text-slate-400 flex items-center gap-1.5 font-semibold">
                        <MapPin className="w-3.5 h-3.5 text-red-400" /> Home Region & Address
                      </span>
                      <div className="font-extrabold text-white text-sm">
                        {player.address || 'Azad Cricket Board Region'}
                      </div>
                    </div>

                    <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-1">
                      <span className="text-slate-400 flex items-center gap-1.5 font-semibold">
                        <Shield className="w-3.5 h-3.5 text-blue-400" /> Official Board ID
                      </span>
                      <div className="font-extrabold text-white text-sm font-mono">
                        {player.id}
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800/80 text-xs text-slate-400 flex items-center justify-between">
                    <span>Registered on: <strong className="text-slate-300">{new Date(player.createdAt).toLocaleDateString()}</strong></span>
                    <span>Status: <strong className="text-emerald-400 uppercase">{player.status}</strong></span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Modal Footer Bar */}
          <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between shrink-0">
            <div className="text-xs text-slate-500 font-medium">
              Azad Cricket Board (ACB) Official Registered Player Profile
            </div>
            <button
              id="footer-close-player-profile-btn"
              onClick={onClose}
              className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      {/* Transfer Request Modal */}
      {showTransferModal && (
        <TransferRequestModal
          player={player}
          onClose={() => setShowTransferModal(false)}
          onSuccess={() => {
            setActiveTab('transfers');
          }}
        />
      )}
    </>
  );
};
