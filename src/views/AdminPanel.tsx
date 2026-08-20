import React, { useState } from 'react';
import { useACB } from '../context/ACBContext';
import { useAuth } from '../context/AuthContext';
import { exportMatchPDFReport, exportPlayerStatsExcel } from '../lib/exportUtils';
import { Tournament, Match, TransferRequest, UserRole } from '../types';
import {
  AlertTriangle,
  ArrowRightLeft,
  BellRing,
  Check,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  EyeOff,
  FileText,
  Key,
  Lock,
  Mail,
  Megaphone,
  PlusCircle,
  RotateCcw,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Trophy,
  User,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  X,
  XCircle,
  Zap,
} from 'lucide-react';

export const AdminPanel: React.FC = () => {
  const {
    teams,
    players,
    matches,
    tournaments,
    announcements,
    transferRequests,
    approveTeam,
    rejectTeam,
    deleteTeam,
    approvePlayer,
    rejectPlayer,
    deletePlayer,
    approvePlayerTransfer,
    rejectPlayerTransfer,
    deleteTransferRequest,
    approveMatch,
    rejectMatch,
    deleteMatch,
    resetMatchScore,
    updateMatch,
    approveLiveScore,
    addTournament,
    updateTournament,
    deleteTournament,
    addAnnouncement,
    deleteAnnouncement,
    siteSettings,
    updateSiteSettings,
    showToast,
    clearAllData,
  } = useACB();

  const { users, role, currentUser, updateUserRole, createUserByAdmin } = useAuth();

  const isSuperAdmin = role === 'super_admin' || currentUser?.email.toLowerCase() === 'aarabmahar@gmail.com';

  const [activeTab, setActiveTab] = useState<'approvals' | 'tournaments' | 'matches' | 'transfers' | 'users' | 'announcements' | 'reports' | 'settings'>('approvals');
  const [approvalFilter, setApprovalFilter] = useState<'all' | 'transfers' | 'teams' | 'players' | 'fixtures' | 'scorecards'>('all');

  // Deletion modals state
  const [deleteDialog, setDeleteDialog] = useState<{
    type: 'tournament' | 'match' | 'team' | 'player' | 'announcement';
    id: string;
    name: string;
  } | null>(null);

  // Transfers Tab Filter
  const [transfersStatusFilter, setTransfersStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [transfersSearchQuery, setTransfersSearchQuery] = useState('');

  // Reject transfer reason modal
  const [rejectingTransferId, setRejectingTransferId] = useState<string | null>(null);
  const [transferRejectionReason, setTransferRejectionReason] = useState('');

  // Filter User List state
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | 'user' | 'super_admin'>('all');

  // Create User ID Modal state
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('user');
  const [showPasswordText, setShowPasswordText] = useState(false);
  const [isCreatingUser, setIsCreatingUser] = useState(false);
  const [createUserError, setCreateUserError] = useState('');

  const pendingTeams = teams.filter((t) => t.status === 'pending');
  const pendingPlayers = players.filter((p) => p.status === 'pending');
  const pendingTransfers = transferRequests.filter((r) => r.status === 'pending');
  
  // Pending match fixtures vs finished scorecards waiting for admin validation
  const pendingFixtures = matches.filter(
    (m) => m.status === 'pending_approval' && !m.teamAScore?.runs && !m.teamBScore?.runs && !m.result
  );
  const pendingScorecards = matches.filter(
    (m) => m.status === 'pending_approval' && ((m.teamAScore?.runs || 0) > 0 || (m.teamBScore?.runs || 0) > 0 || !!m.result)
  );

  const totalPendingCount = pendingTeams.length + pendingPlayers.length + pendingTransfers.length + pendingFixtures.length + pendingScorecards.length;

  const filteredTransfers = transferRequests.filter((r) => {
    const matchesStatus = transfersStatusFilter === 'all' || r.status === transfersStatusFilter;
    const matchesSearch =
      r.playerName.toLowerCase().includes(transfersSearchQuery.toLowerCase()) ||
      r.toTeamName.toLowerCase().includes(transfersSearchQuery.toLowerCase()) ||
      (r.fromTeamName && r.fromTeamName.toLowerCase().includes(transfersSearchQuery.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  const handleAdminCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateUserError('');
    if (!newUserEmail || !newUserEmail.includes('@')) {
      setCreateUserError('Enter a valid Gmail or email address');
      return;
    }
    if (!newUserPassword || newUserPassword.length < 6) {
      setCreateUserError('Password must be at least 6 characters long');
      return;
    }

    setIsCreatingUser(true);
    const res = await createUserByAdmin(newUserEmail, newUserPassword, newUserName, newUserRole);
    setIsCreatingUser(false);

    if (res.success) {
      showToast(
        'Account Created Successfully!',
        `User ID for "${newUserEmail}" created as ${newUserRole === 'super_admin' ? 'Admin' : 'Standard User'}. Log in directly with these credentials!`,
        'success'
      );
      setShowCreateUserModal(false);
      setNewUserName('');
      setNewUserEmail('');
      setNewUserPassword('');
      setNewUserRole('user');
    } else {
      setCreateUserError(res.error || 'Failed to create user account');
    }
  };

  const handleConfirmRejectTransfer = () => {
    if (!rejectingTransferId) return;
    rejectPlayerTransfer(
      rejectingTransferId,
      transferRejectionReason || 'Transfer request declined by Board Admin',
      currentUser?.id,
      currentUser?.name
    );
    setRejectingTransferId(null);
    setTransferRejectionReason('');
  };

  // Announcement State
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementContent, setAnnouncementContent] = useState('');

  // Settings State
  const [websiteName, setWebsiteName] = useState(siteSettings.websiteName);
  const [primaryGround, setPrimaryGround] = useState(siteSettings.primaryGround);

  const filteredUsers = users.filter((u) => {
    if (userRoleFilter === 'all') return true;
    return u.role === userRoleFilter;
  });

  const handlePostAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementTitle || !announcementContent) return;

    addAnnouncement({
      title: announcementTitle,
      content: announcementContent,
      author: isSuperAdmin ? 'Super Admin' : 'Admin',
      createdAt: new Date().toISOString(),
    });

    setAnnouncementTitle('');
    setAnnouncementContent('');
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteSettings({ websiteName, primaryGround });
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-purple-400" />
            <h1 className="text-2xl font-black text-white">ACB Official Administration Portal</h1>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">Approve registrations, manage user permissions, issue broadcasts, and configure site settings</p>
        </div>

        <div className="flex items-center gap-2 bg-purple-950/60 p-2.5 rounded-xl border border-purple-500/40 text-xs text-purple-300 font-bold">
          <ShieldCheck className="w-4 h-4 text-purple-400" />
          <span>Access Level: {isSuperAdmin ? 'Super Admin' : 'User'}</span>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto text-xs font-bold border-b border-slate-800 pb-2">
        {[
          { id: 'approvals', label: `Pending Approvals (${totalPendingCount})`, icon: Clock },
          { id: 'tournaments', label: `Tournaments Control (${tournaments.length})`, icon: Trophy },
          { id: 'matches', label: `Matches & Fixtures (${matches.length})`, icon: Zap },
          { id: 'transfers', label: `Player Transfers (${transferRequests.length})`, icon: ArrowRightLeft },
          { id: 'users', label: `Admin Management & Users (${users.length})`, icon: Users },
          { id: 'announcements', label: 'Announcements Broadcast', icon: Megaphone },
          { id: 'reports', label: 'PDF / Excel Reports', icon: FileText },
          { id: 'settings', label: 'Board Settings', icon: Settings },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`px-4 py-2.5 rounded-xl flex items-center gap-2 shrink-0 transition-all ${
                activeTab === t.id
                  ? 'bg-purple-600 text-white font-extrabold shadow-lg'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Pending Approvals */}
      {activeTab === 'approvals' && (
        <div className="space-y-6">
          {/* Category Filter Pills for Approvals */}
          <div className="flex items-center gap-2 overflow-x-auto text-xs font-bold">
            {[
              { id: 'all', label: `All Pending (${totalPendingCount})` },
              { id: 'transfers', label: `Player Transfers (${pendingTransfers.length})` },
              { id: 'teams', label: `Teams (${pendingTeams.length})` },
              { id: 'players', label: `Players (${pendingPlayers.length})` },
              { id: 'fixtures', label: `Fixtures (${pendingFixtures.length})` },
              { id: 'scorecards', label: `Scorecards (${pendingScorecards.length})` },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setApprovalFilter(f.id as any)}
                className={`px-3 py-1.5 rounded-lg transition-all shrink-0 ${
                  approvalFilter === f.id
                    ? 'bg-purple-600 text-white shadow'
                    : 'bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {totalPendingCount === 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-2">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto opacity-80" />
              <h3 className="text-base font-extrabold text-white">All Clear! No Pending Requests</h3>
              <p className="text-xs text-slate-400">All team registrations, player profiles, transfer requests, and match scorecards have been processed.</p>
            </div>
          )}

          {/* Pending Player Transfers */}
          {(approvalFilter === 'all' || approvalFilter === 'transfers') && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-extrabold text-sm text-purple-400 uppercase tracking-wider flex items-center gap-2">
                  <ArrowRightLeft className="w-4 h-4" /> Pending Player Transfers ({pendingTransfers.length})
                </span>
                <span className="text-[11px] text-slate-400">Requires Board Admin confirmation to officially move player</span>
              </div>

              {pendingTransfers.length === 0 ? (
                <div className="text-center py-4 text-slate-500 text-xs">No pending player transfer requests</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {pendingTransfers.map((req) => (
                    <div key={req.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                      <div className="flex items-center gap-3">
                        <img src={req.playerPhoto} alt="" className="w-12 h-12 rounded-xl object-cover border border-purple-500/40" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <div className="font-extrabold text-white text-sm">{req.playerName}</div>
                            <span className="text-[11px] text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                              PENDING
                            </span>
                          </div>
                          <div className="text-xs text-purple-300 font-semibold">{req.playerRole} #{req.jerseyNumber || ''}</div>
                          <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                            <span className="text-slate-300 font-semibold">{req.fromTeamName || 'Free Agent'}</span>
                            <ArrowRightLeft className="w-3 h-3 text-purple-400" />
                            <span className="text-emerald-400 font-bold">{req.toTeamName}</span>
                          </div>
                        </div>
                      </div>

                      <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 text-[11px] space-y-1 text-slate-300">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Requested by:</span>
                          <span className="font-bold text-white">{req.requestedByName}</span>
                        </div>
                        {req.transferFee && (
                          <div className="flex justify-between">
                            <span className="text-slate-400">Transfer Fee:</span>
                            <span className="font-bold text-emerald-400">{req.transferFee}</span>
                          </div>
                        )}
                        {req.reason && (
                          <div className="text-slate-400 pt-1 border-t border-slate-800 text-[10px]">
                            Reason: <span className="text-slate-200">{req.reason}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                        <button
                          onClick={() => {
                            setRejectingTransferId(req.id);
                            setTransferRejectionReason('');
                          }}
                          className="px-3.5 py-1.5 bg-rose-900/40 hover:bg-rose-900/70 text-rose-300 text-xs font-bold rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Decline Transfer
                        </button>
                        <button
                          onClick={() => approvePlayerTransfer(req.id, currentUser?.id, currentUser?.name)}
                          className="px-4 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-extrabold rounded-lg flex items-center gap-1.5 shadow-md shadow-purple-600/30 transition-all cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve & Transfer Player
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Pending Teams */}
          {(approvalFilter === 'all' || approvalFilter === 'teams') && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-extrabold text-sm text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" /> Pending Team Registrations ({pendingTeams.length})
                </span>
              </div>

              {pendingTeams.length === 0 ? (
                <div className="text-center py-4 text-slate-500 text-xs">No pending team registration requests</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {pendingTeams.map((t) => (
                    <div key={t.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                      <div className="flex items-center gap-3">
                        <img src={t.logoUrl} alt="" className="w-10 h-10 rounded-xl object-cover" />
                        <div>
                          <div className="font-extrabold text-white text-sm">{t.name} ({t.shortName})</div>
                          <div className="text-xs text-slate-400">{t.city} | Category: {t.category} | Contact: {t.contactNumber}</div>
                        </div>
                      </div>
                      <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                        <button
                          onClick={() => rejectTeam(t.id)}
                          className="px-3 py-1.5 bg-rose-900/40 hover:bg-rose-900/70 text-rose-300 text-xs font-bold rounded-lg flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                        <button
                          onClick={() => approveTeam(t.id, true)}
                          className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg flex items-center gap-1 shadow"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve Team
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Pending Players */}
          {(approvalFilter === 'all' || approvalFilter === 'players') && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-extrabold text-sm text-amber-400 uppercase tracking-wider flex items-center gap-2">
                  <Users className="w-4 h-4" /> Pending Player Registrations ({pendingPlayers.length})
                </span>
              </div>

              {pendingPlayers.length === 0 ? (
                <div className="text-center py-4 text-slate-500 text-xs">No pending player registration requests</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {pendingPlayers.map((p) => {
                    const team = teams.find((t) => t.id === p.teamId);
                    return (
                      <div key={p.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                        <div className="flex items-center gap-3">
                          <img src={p.photoUrl} alt="" className="w-10 h-10 rounded-full object-cover border border-amber-500/30" />
                          <div>
                            <div className="font-extrabold text-white text-sm">{p.name} {p.jerseyNumber ? `#${p.jerseyNumber}` : ''}</div>
                            <div className="text-xs text-slate-400">{p.role} | Team: {team?.name || 'Free Agent'} | Contact: {p.mobileNumber}</div>
                          </div>
                        </div>
                        <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                          <button
                            onClick={() => rejectPlayer(p.id)}
                            className="px-3 py-1.5 bg-rose-900/40 hover:bg-rose-900/70 text-rose-300 text-xs font-bold rounded-lg flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Reject
                          </button>
                          <button
                            onClick={() => approvePlayer(p.id, true)}
                            className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold rounded-lg flex items-center gap-1 shadow"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Approve Player
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Pending Match Fixtures */}
          {(approvalFilter === 'all' || approvalFilter === 'fixtures') && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-extrabold text-sm text-cyan-400 uppercase tracking-wider flex items-center gap-2">
                  <Clock className="w-4 h-4" /> Pending Match Schedule Requests ({pendingFixtures.length})
                </span>
              </div>

              {pendingFixtures.length === 0 ? (
                <div className="text-center py-4 text-slate-500 text-xs">No pending match fixture requests</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {pendingFixtures.map((m) => (
                    <div key={m.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                      <div>
                        <div className="font-extrabold text-white text-sm">{m.teamAName} vs {m.teamBName}</div>
                        <div className="text-xs text-slate-400 mt-1">Venue: {m.venue} | Date: {m.date} {m.time} | Overs: {m.totalOvers} ({m.type})</div>
                      </div>
                      <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                        <button
                          onClick={() => rejectMatch(m.id)}
                          className="px-3 py-1.5 bg-rose-900/40 hover:bg-rose-900/70 text-rose-300 text-xs font-bold rounded-lg flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject Match
                        </button>
                        <button
                          onClick={() => approveMatch(m.id, true)}
                          className="px-4 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-lg flex items-center gap-1 shadow"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve & Schedule
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Pending Match Scorecards / Official Results */}
          {(approvalFilter === 'all' || approvalFilter === 'scorecards') && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-extrabold text-sm text-purple-400 uppercase tracking-wider flex items-center gap-2">
                  <FileText className="w-4 h-4" /> Pending Official Match Scorecards ({pendingScorecards.length})
                </span>
              </div>

              {pendingScorecards.length === 0 ? (
                <div className="text-center py-4 text-slate-500 text-xs">No pending match scorecards waiting for admin verification</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {pendingScorecards.map((m) => (
                    <div key={m.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                      <div>
                        <div className="font-extrabold text-white text-sm">{m.teamAName} vs {m.teamBName}</div>
                        <div className="text-xs text-emerald-400 font-bold mt-1">
                          {m.teamAName}: {m.teamAScore.runs}/{m.teamAScore.wickets} ({m.teamAScore.overs} ov) | {m.teamBName}: {m.teamBScore.runs}/{m.teamBScore.wickets} ({m.teamBScore.overs} ov)
                        </div>
                        <div className="text-xs text-purple-300 font-semibold mt-0.5">Result: {m.result || 'Match Completed'}</div>
                      </div>
                      <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                        <button
                          onClick={() => approveLiveScore(m.id, false)}
                          className="px-3 py-1.5 bg-amber-900/40 hover:bg-amber-900/70 text-amber-300 text-xs font-bold rounded-lg flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Return to Live
                        </button>
                        <button
                          onClick={() => approveLiveScore(m.id, true)}
                          className="px-4 py-1.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-lg flex items-center gap-1 shadow"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve Official Result
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab: Tournaments Master Control */}
      {activeTab === 'tournaments' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-purple-950/60 to-slate-900 border border-purple-500/30 rounded-2xl p-6 shadow-xl flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Trophy className="w-6 h-6 text-purple-400" />
                <h2 className="text-xl font-black text-white">Super Admin Tournaments Management</h2>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-xl">
                Super Admin has full authority to create, edit, change lifecycle status, and permanently delete tournaments from the system.
              </p>
            </div>

            <div className="flex items-center gap-2 bg-slate-950/80 p-3 rounded-xl border border-purple-500/20 text-xs font-bold text-purple-300">
              <ShieldCheck className="w-4 h-4 text-purple-400" />
              <span>Total Registered: {tournaments.length}</span>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <span className="font-extrabold text-sm text-white">All Registered Tournaments ({tournaments.length})</span>
            </div>

            {tournaments.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs">No tournaments available.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800 uppercase text-[10px]">
                    <tr>
                      <th className="p-3.5">Tournament</th>
                      <th className="p-3.5">Venue</th>
                      <th className="p-3.5">Dates</th>
                      <th className="p-3.5">Teams</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Super Admin Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {tournaments.map((tr) => (
                      <tr key={tr.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="p-3.5">
                          <div className="flex items-center gap-3">
                            <img src={tr.logoUrl} alt="" className="w-10 h-10 rounded-xl object-cover border border-slate-700 shrink-0" />
                            <div>
                              <div className="font-extrabold text-white text-sm">{tr.name}</div>
                              <div className="text-[10px] text-slate-500 font-mono">ID: {tr.id}</div>
                            </div>
                          </div>
                        </td>
                        <td className="p-3.5 text-slate-300 font-medium">{tr.venue}</td>
                        <td className="p-3.5 text-slate-400 text-[11px]">{tr.startDate} - {tr.endDate}</td>
                        <td className="p-3.5 font-bold text-white">{tr.teamsCount}</td>
                        <td className="p-3.5">
                          <select
                            value={tr.status}
                            onChange={(e) => updateTournament(tr.id, { status: e.target.value as any })}
                            className="bg-slate-950 border border-slate-700 text-purple-300 text-[11px] rounded-lg px-2 py-1 font-bold cursor-pointer"
                          >
                            <option value="upcoming">Upcoming</option>
                            <option value="ongoing">Ongoing</option>
                            <option value="completed">Completed</option>
                          </select>
                        </td>
                        <td className="p-3.5 text-right">
                          <button
                            onClick={() =>
                              setDeleteDialog({
                                type: 'tournament',
                                id: tr.id,
                                name: tr.name,
                              })
                            }
                            className="px-3 py-1.5 bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete Tournament
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Matches Master Control */}
      {activeTab === 'matches' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-emerald-950/60 to-slate-900 border border-emerald-500/30 rounded-2xl p-6 shadow-xl flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Zap className="w-6 h-6 text-emerald-400" />
                <h2 className="text-xl font-black text-white">Super Admin Matches & Fixtures Control</h2>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-xl">
                Reset live scores, change match status, approve scorecards, or permanently delete fixtures from the board schedule.
              </p>
            </div>

            <div className="flex items-center gap-2 bg-slate-950/80 p-3 rounded-xl border border-emerald-500/20 text-xs font-bold text-emerald-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Total Matches: {matches.length}</span>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <span className="font-extrabold text-sm text-white">All Fixtures & Matches ({matches.length})</span>
            </div>

            {matches.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs">No matches registered.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800 uppercase text-[10px]">
                    <tr>
                      <th className="p-3.5">Teams</th>
                      <th className="p-3.5">Scores</th>
                      <th className="p-3.5">Venue & Date</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Super Admin Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {matches.map((m) => (
                      <tr key={m.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="p-3.5">
                          <div className="font-extrabold text-white text-sm">{m.teamAName} vs {m.teamBName}</div>
                          <div className="text-[10px] text-slate-500">{m.matchType} ({m.overs} Overs)</div>
                        </td>
                        <td className="p-3.5">
                          <div className="font-mono text-emerald-400 font-bold">
                            {m.teamAName}: {m.teamAScore?.runs || 0}/{m.teamAScore?.wickets || 0}
                          </div>
                          <div className="font-mono text-slate-300 font-bold">
                            {m.teamBName}: {m.teamBScore?.runs || 0}/{m.teamBScore?.wickets || 0}
                          </div>
                        </td>
                        <td className="p-3.5 text-slate-300">
                          <div>{m.ground}</div>
                          <div className="text-[10px] text-slate-500">{m.date} | {m.time}</div>
                        </td>
                        <td className="p-3.5">
                          <select
                            value={m.status}
                            onChange={(e) => updateMatch(m.id, { status: e.target.value as any })}
                            className="bg-slate-950 border border-slate-700 text-emerald-300 text-[11px] rounded-lg px-2 py-1 font-bold cursor-pointer"
                          >
                            <option value="upcoming">Upcoming</option>
                            <option value="live">Live</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                            <option value="pending_approval">Pending Approval</option>
                          </select>
                        </td>
                        <td className="p-3.5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => resetMatchScore(m.id)}
                              title="Reset Score to 0"
                              className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500 text-amber-400 hover:text-slate-950 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1 cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" /> Reset
                            </button>
                            <button
                              onClick={() =>
                                setDeleteDialog({
                                  type: 'match',
                                  id: m.id,
                                  name: `${m.teamAName} vs ${m.teamBName}`,
                                })
                              }
                              className="px-2.5 py-1 bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Player Transfers Window & Roster Management */}
      {activeTab === 'transfers' && (
        <div className="space-y-6">
          {/* Header Bar */}
          <div className="bg-gradient-to-r from-purple-950/60 to-slate-900 border border-purple-500/30 rounded-2xl p-6 shadow-xl flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <ArrowRightLeft className="w-6 h-6 text-purple-400" />
                <h2 className="text-xl font-black text-white">ACB Official Player Transfers & Window</h2>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-xl">
                Teams and players can submit transfer requests. All transfers remain in <strong>PENDING</strong> status until approved by the Board Administration. Once approved, player records and team rosters are automatically updated.
              </p>
            </div>

            <div className="flex items-center gap-3 bg-slate-950/80 p-3 rounded-xl border border-purple-500/20 text-xs">
              <div className="text-center px-3 border-r border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Total</span>
                <span className="text-base font-black text-white">{transferRequests.length}</span>
              </div>
              <div className="text-center px-3 border-r border-slate-800">
                <span className="text-[10px] text-amber-400 uppercase font-bold block">Pending</span>
                <span className="text-base font-black text-amber-400">{pendingTransfers.length}</span>
              </div>
              <div className="text-center px-3">
                <span className="text-[10px] text-emerald-400 uppercase font-bold block">Approved</span>
                <span className="text-base font-black text-emerald-400">
                  {transferRequests.filter((t) => t.status === 'approved').length}
                </span>
              </div>
            </div>
          </div>

          {/* Search & Filter Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 p-3.5 rounded-2xl border border-slate-800">
            <div className="flex items-center gap-2 bg-slate-950 px-3.5 py-2 rounded-xl border border-slate-800 w-full sm:w-80">
              <ArrowRightLeft className="w-4 h-4 text-purple-400 shrink-0" />
              <input
                type="text"
                placeholder="Search player, source team, or target team..."
                value={transfersSearchQuery}
                onChange={(e) => setTransfersSearchQuery(e.target.value)}
                className="bg-transparent text-xs text-white outline-none w-full placeholder:text-slate-500"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-bold">
              {[
                { id: 'all', label: `All (${transferRequests.length})` },
                { id: 'pending', label: `Pending (${pendingTransfers.length})` },
                { id: 'approved', label: `Approved (${transferRequests.filter((t) => t.status === 'approved').length})` },
                { id: 'rejected', label: `Rejected (${transferRequests.filter((t) => t.status === 'rejected').length})` },
              ].map((filter) => (
                <button
                  key={filter.id}
                  onClick={() => setTransfersStatusFilter(filter.id as any)}
                  className={`px-3.5 py-1.5 rounded-xl transition-all font-bold ${
                    transfersStatusFilter === filter.id
                      ? 'bg-purple-600 text-white shadow'
                      : 'bg-slate-950 text-slate-400 hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          {/* Transfers List */}
          {filteredTransfers.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-2">
              <ArrowRightLeft className="w-10 h-10 text-slate-600 mx-auto" />
              <h3 className="text-base font-bold text-white">No Transfer Records Found</h3>
              <p className="text-xs text-slate-400">There are no transfer requests matching the active filter.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTransfers.map((req) => (
                <div
                  key={req.id}
                  className={`bg-slate-900 border rounded-2xl p-5 shadow-xl space-y-4 transition-all ${
                    req.status === 'pending'
                      ? 'border-amber-500/40 bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/20'
                      : req.status === 'approved'
                      ? 'border-emerald-500/30'
                      : 'border-rose-500/30'
                  }`}
                >
                  {/* Player header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={req.playerPhoto}
                        alt={req.playerName}
                        className="w-12 h-12 rounded-xl object-cover border-2 border-purple-500/40"
                      />
                      <div>
                        <div className="font-black text-white text-base">{req.playerName}</div>
                        <div className="text-xs text-purple-300 font-bold">
                          {req.playerRole} {req.jerseyNumber ? `• #${req.jerseyNumber}` : ''}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                        req.status === 'pending'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse'
                          : req.status === 'approved'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      }`}
                    >
                      {req.status}
                    </span>
                  </div>

                  {/* Transfer Route Visualizer */}
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80 flex items-center justify-between gap-2">
                    <div className="text-center flex-1 min-w-0">
                      <span className="text-[10px] text-slate-500 uppercase font-bold block">Current Team</span>
                      <span className="text-xs font-extrabold text-slate-300 truncate block">
                        {req.fromTeamName || 'Free Agent'}
                      </span>
                    </div>

                    <div className="p-1.5 bg-purple-950/60 rounded-full border border-purple-500/40 shrink-0">
                      <ArrowRightLeft className="w-4 h-4 text-purple-400" />
                    </div>

                    <div className="text-center flex-1 min-w-0">
                      <span className="text-[10px] text-emerald-400 uppercase font-bold block">Target Team</span>
                      <span className="text-xs font-extrabold text-emerald-400 truncate block">
                        {req.toTeamName}
                      </span>
                    </div>
                  </div>

                  {/* Metadata info */}
                  <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/60 text-slate-400">
                    <div>
                      <span className="text-[10px] text-slate-500 block">Requested by:</span>
                      <span className="font-bold text-slate-200">{req.requestedByName}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Date Submitted:</span>
                      <span className="font-bold text-slate-200">{new Date(req.createdAt).toLocaleDateString()}</span>
                    </div>
                    {req.transferFee && (
                      <div>
                        <span className="text-[10px] text-slate-500 block">Transfer Fee / Value:</span>
                        <span className="font-black text-emerald-400">{req.transferFee}</span>
                      </div>
                    )}
                    {req.approvedByName && (
                      <div>
                        <span className="text-[10px] text-slate-500 block">Processed By:</span>
                        <span className="font-bold text-purple-300">{req.approvedByName}</span>
                      </div>
                    )}
                  </div>

                  {/* Transfer Reason */}
                  {req.reason && (
                    <div className="text-xs bg-purple-950/20 border border-purple-500/20 p-2.5 rounded-xl text-slate-300">
                      <span className="text-[10px] font-bold text-purple-300 block mb-0.5">Transfer Reason / Justification:</span>
                      {req.reason}
                    </div>
                  )}

                  {/* Rejection Reason if Rejected */}
                  {req.status === 'rejected' && req.rejectionReason && (
                    <div className="text-xs bg-rose-950/30 border border-rose-500/30 p-2.5 rounded-xl text-rose-200">
                      <span className="text-[10px] font-bold text-rose-400 block mb-0.5">Decline Reason:</span>
                      {req.rejectionReason}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                    {isSuperAdmin && (
                      <button
                        onClick={() => deleteTransferRequest(req.id)}
                        className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg text-xs flex items-center gap-1 transition-colors cursor-pointer"
                        title="Delete record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span className="text-[10px]">Delete</span>
                      </button>
                    )}

                    {req.status === 'pending' ? (
                      <div className="flex items-center gap-2 ml-auto">
                        <button
                          onClick={() => {
                            setRejectingTransferId(req.id);
                            setTransferRejectionReason('');
                          }}
                          className="px-3 py-1.5 bg-rose-900/40 hover:bg-rose-900/70 text-rose-300 text-xs font-bold rounded-xl flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Decline
                        </button>
                        <button
                          onClick={() => approvePlayerTransfer(req.id, currentUser?.id, currentUser?.name)}
                          className="px-4 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-extrabold rounded-xl flex items-center gap-1.5 shadow-md shadow-purple-600/30 transition-all cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve Transfer
                        </button>
                      </div>
                    ) : (
                      <div className="ml-auto text-[11px] text-slate-500 font-semibold italic">
                        {req.status === 'approved' ? '✓ Player officially transferred' : '✗ Transfer request closed'}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: User Roles & Access Control */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          {/* Super Admin Status Banner */}
          {!isSuperAdmin && (
            <div className="bg-amber-950/40 border border-amber-500/40 p-4 rounded-xl text-amber-200 text-xs flex items-center gap-3">
              <Lock className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <span className="font-bold block">Super Admin Access Required</span>
                Only the Super Admin account can manage user role permissions and access levels.
              </div>
            </div>
          )}

          {/* Registered User Accounts Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-extrabold text-sm text-cyan-400 uppercase tracking-wider flex items-center gap-2">
                  <UserCheck className="w-4 h-4" /> All Registered Accounts & Access Controls
                </span>
                {isSuperAdmin && (
                  <button
                    onClick={() => {
                      setCreateUserError('');
                      setShowCreateUserModal(true);
                    }}
                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-lg flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>+ Create User / Admin Account ID</span>
                  </button>
                )}
              </div>

              {/* Role filter */}
              <div className="flex items-center gap-1 text-xs">
                <span className="text-slate-400 font-bold">Filter:</span>
                {(['all', 'super_admin', 'user'] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => setUserRoleFilter(r)}
                    className={`px-2 py-1 rounded text-[10px] font-bold capitalize transition-colors ${
                      userRoleFilter === r
                        ? 'bg-purple-600 text-white'
                        : 'bg-slate-950 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    {r.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 font-bold uppercase border-b border-slate-800">
                  <tr>
                    <th className="p-3">User</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Current Role</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Access Level Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-medium">
                  {filteredUsers.map((u) => {
                    const isPrimaryOwner = u.email.toLowerCase() === 'aarabmahar@gmail.com';
                    const isSuper = u.role === 'super_admin';

                    return (
                      <tr key={u.id} className="hover:bg-slate-800/40">
                        <td className="p-3 font-bold text-white flex items-center gap-2">
                          <img
                            src={u.avatarUrl || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80'}
                            alt=""
                            className="w-6 h-6 rounded-full object-cover"
                          />
                          {u.name}
                        </td>
                        <td className="p-3 text-slate-400">{u.email}</td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded font-black text-[10px] uppercase ${
                              isPrimaryOwner
                                ? 'bg-amber-400 text-slate-950 font-extrabold shadow'
                                : isSuper
                                ? 'bg-amber-500/90 text-slate-950 font-extrabold'
                                : 'bg-emerald-600 text-white'
                            }`}
                          >
                            {isPrimaryOwner ? 'Primary Admin (Owner)' : isSuper ? 'Admin' : 'User'}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800 px-2 py-0.5 rounded font-bold">
                            Verified
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          {isPrimaryOwner ? (
                            <span className="text-[10px] text-amber-400 font-bold bg-amber-950/40 border border-amber-800/60 px-2.5 py-1 rounded-lg">
                              Primary Owner
                            </span>
                          ) : isSuperAdmin ? (
                            <div className="flex items-center justify-end gap-1.5">
                              {isSuper ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const res = updateUserRole(u.id, 'user');
                                    if (res.success) {
                                      showToast('Admin Removed', `${u.name} is now a standard user.`, 'info');
                                    } else {
                                      showToast('Error', res.error || 'Failed to remove admin.', 'error');
                                    }
                                  }}
                                  className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-lg text-[11px] shadow transition-colors cursor-pointer"
                                >
                                  Remove Admin Role
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const res = updateUserRole(u.id, 'super_admin');
                                    if (res.success) {
                                      showToast('Admin Added', `${u.name} has been promoted to Admin!`, 'success');
                                    } else {
                                      showToast('Error', res.error || 'Failed to promote user.', 'error');
                                    }
                                  }}
                                  className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-[11px] shadow transition-colors cursor-pointer"
                                >
                                  Make Admin
                                </button>
                              )}
                            </div>
                          ) : (
                            <span className="text-[10px] text-slate-500">Super Admin Only</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Announcements Broadcast */}
      {activeTab === 'announcements' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-extrabold text-sm text-cyan-400 uppercase tracking-wider flex items-center gap-2">
              <Megaphone className="w-4 h-4" /> Issue Broadcast Announcement
            </span>
          </div>

          <form onSubmit={handlePostAnnouncement} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-slate-300 block mb-1">Headline Title *</label>
              <input
                required
                type="text"
                placeholder="e.g. Azad Cricket Board Premier Cup Registration Open!"
                value={announcementTitle}
                onChange={(e) => setAnnouncementTitle(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            <div>
              <label className="font-bold text-slate-300 block mb-1">Announcement Body *</label>
              <textarea
                required
                rows={3}
                placeholder="Enter details about match schedule changes, rules, or upcoming trial dates..."
                value={announcementContent}
                onChange={(e) => setAnnouncementContent(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-black rounded-xl text-xs shadow-lg uppercase tracking-wider flex items-center gap-2 cursor-pointer"
            >
              <BellRing className="w-4 h-4" /> Publish Broadcast
            </button>
          </form>

          {/* Active Announcements List */}
          <div className="pt-4 border-t border-slate-800 space-y-3">
            <h4 className="font-extrabold text-sm text-white">Active Board Broadcasts ({announcements.length})</h4>
            {announcements.length === 0 ? (
              <div className="text-slate-500 text-xs py-2">No announcements currently published.</div>
            ) : (
              <div className="space-y-2">
                {announcements.map((ann) => (
                  <div key={ann.id} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="font-black text-white text-xs">{ann.title}</div>
                      <p className="text-[11px] text-slate-300 line-clamp-2">{ann.content}</p>
                      <div className="text-[10px] text-cyan-400 font-mono">{ann.date} • by {ann.author}</div>
                    </div>
                    {isSuperAdmin && (
                      <button
                        onClick={() =>
                          setDeleteDialog({
                            type: 'announcement',
                            id: ann.id,
                            name: ann.title,
                          })
                        }
                        className="p-1.5 bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white rounded-lg text-xs transition-colors shrink-0 cursor-pointer"
                        title="Delete Broadcast"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: PDF / Excel Export Center */}
      {activeTab === 'reports' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-extrabold text-sm text-emerald-400 uppercase tracking-wider flex items-center gap-2">
              <FileText className="w-4 h-4" /> Official Export Reports
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
              <h4 className="font-extrabold text-white text-sm">Download Player Career Statistics (Excel)</h4>
              <p className="text-xs text-slate-400">Generates a complete spreadsheet including runs, wickets, averages, economy rates, and strike rates.</p>
              <button
                onClick={() => exportPlayerStatsExcel(players)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center gap-2"
              >
                <Download className="w-4 h-4" /> Export Excel
              </button>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
              <h4 className="font-extrabold text-white text-sm">Download Latest Match PDF Summary</h4>
              <p className="text-xs text-slate-400">Generates an official ACB PDF match scorecard report ready for printing or archive.</p>
              <button
                onClick={() => matches[0] && exportMatchPDFReport(matches[0])}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl flex items-center gap-2"
              >
                <Download className="w-4 h-4" /> Export PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Site Settings */}
      {activeTab === 'settings' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="font-extrabold text-sm text-purple-400 uppercase tracking-wider flex items-center gap-2">
                <Settings className="w-4 h-4" /> Board Branding Settings
              </span>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-4 text-xs max-w-md">
              <div>
                <label className="font-bold text-slate-300 block mb-1">Board / Website Name *</label>
                <input
                  required
                  type="text"
                  value={websiteName}
                  onChange={(e) => setWebsiteName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1">Primary Stadium / Venue *</label>
                <input
                  required
                  type="text"
                  value={primaryGround}
                  onChange={(e) => setPrimaryGround(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-xs rounded-xl shadow-lg cursor-pointer"
              >
                Save Configuration
              </button>
            </form>
          </div>

          {/* Super Admin Clean Slate & Reset Control */}
          {isSuperAdmin && (
            <div className="bg-slate-900 border border-rose-900/40 rounded-2xl p-5 shadow-xl space-y-3">
              <div className="flex items-center gap-2 text-rose-400 font-extrabold text-sm border-b border-slate-800 pb-2">
                <Trash2 className="w-4 h-4" />
                <span>Reset Database & Clear All Data</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed max-w-xl">
                Wipes all demo/test matches, registered teams, players, tournaments, announcements, and transfers.
                Use this to start with a fresh, clean board so you and your team can input genuine live competition data.
              </p>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Are you sure you want to clear all data? This will reset all teams, players, tournaments, and matches to empty so you can add your real data.')) {
                    clearAllData();
                  }
                }}
                className="px-4 py-2 bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/40 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Wipe All Data & Start Fresh
              </button>
            </div>
          )}
        </div>
      )}

      {/* Create User / Admin Account ID Modal */}
      {showCreateUserModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-emerald-400 font-extrabold text-base">
                <UserPlus className="w-5 h-5" />
                <span>Create User / Admin Account ID</span>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateUserModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Register a new account or Admin ID with Gmail and Password. The created user can immediately log in to the portal using these credentials.
            </p>

            {createUserError && (
              <div className="p-3 bg-rose-950/60 border border-rose-800/80 rounded-xl text-rose-300 text-xs font-semibold flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{createUserError}</span>
              </div>
            )}

            <form onSubmit={handleAdminCreateUser} className="space-y-4 text-xs">
              <div>
                <label className="font-extrabold text-slate-300 block mb-1">
                  Full Name / Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sardar Farooq"
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-white font-medium focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-extrabold text-slate-300 block mb-1">
                  Gmail / Email Address <span className="text-emerald-400">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="e.g. farooq@gmail.com"
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-white font-medium focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-extrabold text-slate-300 block mb-1">
                  Password <span className="text-emerald-400">* (Min 6 characters)</span>
                </label>
                <div className="relative">
                  <Key className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type={showPasswordText ? 'text' : 'password'}
                    required
                    minLength={6}
                    placeholder="Set login password (e.g. Pass123#)"
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-10 py-2.5 text-white font-medium focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswordText(!showPasswordText)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-200"
                  >
                    {showPasswordText ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="font-extrabold text-slate-300 block mb-1">
                  Account Type / Access Role <span className="text-emerald-400">*</span>
                </label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as UserRole)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white font-bold focus:outline-none focus:border-emerald-500"
                >
                  <option value="user">Standard User (App Access)</option>
                  <option value="super_admin">Super Admin (Full Admin Portal Access)</option>
                </select>
                <p className="text-[10px] text-slate-400 mt-1">
                  {newUserRole === 'super_admin'
                    ? '⚠️ Super Admin role grants full control over tournament matches, teams, and user accounts.'
                    : 'Standard user role allows participating in fantasy cricket, following teams, and viewing matches.'}
                </p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateUserModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreatingUser}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl text-xs shadow-lg flex items-center gap-1.5 disabled:opacity-50 transition-all cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{isCreatingUser ? 'Creating Account...' : 'Create Account ID'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reject Transfer Reason Modal */}
      {rejectingTransferId && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-rose-400 font-extrabold text-base">
                <XCircle className="w-5 h-5" />
                <span>Decline Player Transfer Request</span>
              </div>
              <button
                type="button"
                onClick={() => setRejectingTransferId(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Please specify the reason for declining this transfer request so the requesting franchise/manager understands why it was rejected.
            </p>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1.5">
                Reason / Note for Rejection
              </label>
              <textarea
                rows={3}
                placeholder="e.g. Contract lock-in active until season end, roster limits reached, or agreement with current team missing."
                value={transferRejectionReason}
                onChange={(e) => setTransferRejectionReason(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setRejectingTransferId(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRejectTransfer}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-extrabold rounded-xl text-xs shadow-lg flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
                <span>Decline & Notify Team</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Super Admin Universal Delete Confirmation Modal */}
      {deleteDialog && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-800/80 w-full max-w-md rounded-2xl p-6 text-slate-100 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="p-3 bg-rose-950/60 rounded-xl border border-rose-800/60">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-white capitalize">
                  Delete {deleteDialog.type}?
                </h3>
                <p className="text-xs text-slate-400">Super Admin Permanent Action</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-3 rounded-xl border border-slate-800">
              Are you sure you want to permanently delete <strong>"{deleteDialog.name}"</strong>? This will remove all associated records from the ACB platform.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setDeleteDialog(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (deleteDialog.type === 'tournament') {
                    deleteTournament(deleteDialog.id);
                  } else if (deleteDialog.type === 'match') {
                    deleteMatch(deleteDialog.id);
                  } else if (deleteDialog.type === 'team') {
                    deleteTeam(deleteDialog.id);
                  } else if (deleteDialog.type === 'player') {
                    deletePlayer(deleteDialog.id);
                  } else if (deleteDialog.type === 'announcement') {
                    deleteAnnouncement(deleteDialog.id);
                  }
                  setDeleteDialog(null);
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-black rounded-xl shadow-lg flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
