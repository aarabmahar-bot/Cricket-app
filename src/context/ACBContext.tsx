import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  Announcement,
  BallEvent,
  BattingEntry,
  BowlingEntry,
  FallOfWicket,
  InningScore,
  Match,
  MatchStatus,
  NotificationItem,
  Partnership,
  Player,
  SiteSettings,
  Team,
  Tournament,
  TransferRequest,
} from '../types';
import {
  INITIAL_ANNOUNCEMENTS,
  INITIAL_MATCHES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PLAYERS,
  INITIAL_SETTINGS,
  INITIAL_TEAMS,
  INITIAL_TOURNAMENTS,
  INITIAL_TRANSFERS,
} from '../lib/mockData';
import { calculatePlayerRankings } from '../lib/rankingsEngine';
import { realtimeHub } from '../lib/supabase';

interface ACBContextType {
  teams: Team[];
  players: Player[];
  matches: Match[];
  tournaments: Tournament[];
  announcements: Announcement[];
  notifications: NotificationItem[];
  transferRequests: TransferRequest[];
  siteSettings: SiteSettings;
  theme: 'dark' | 'light';
  toggleTheme: () => void;

  // Actions
  addTeam: (team: Omit<Team, 'id' | 'createdAt' | 'status' | 'followersCount' | 'matchesPlayed' | 'wins' | 'losses' | 'ties' | 'netRunRate'>) => boolean;
  approveTeam: (teamId: string, isApproved?: boolean) => void;
  rejectTeam: (teamId: string) => void;
  followTeam: (teamId: string) => void;

  addPlayer: (player: Omit<Player, 'id' | 'createdAt' | 'status' | 'matches' | 'innings' | 'runs' | 'ballsFaced' | 'average' | 'strikeRate' | 'highestScore' | 'isHighestNotOut' | 'hundreds' | 'fifties' | 'ducks' | 'fours' | 'sixes' | 'wickets' | 'oversBowled' | 'runsConceded' | 'bowlingAverage' | 'economy' | 'maidens' | 'bestBowlingRuns' | 'bestBowlingWickets' | 'catches' | 'stumpings' | 'runOuts'>) => void;
  approvePlayer: (playerId: string, isApproved?: boolean) => void;
  rejectPlayer: (playerId: string) => void;

  // Transfer System
  requestPlayerTransfer: (data: Omit<TransferRequest, 'id' | 'requestDate' | 'status'>) => void;
  approvePlayerTransfer: (requestId: string, adminId?: string, adminName?: string) => void;
  rejectPlayerTransfer: (requestId: string, rejectionReason?: string, adminId?: string, adminName?: string) => void;
  deleteTransferRequest: (requestId: string) => void;

  addMatch: (match: Omit<Match, 'id' | 'createdAt' | 'status' | 'currentInnings' | 'balls'>) => void;
  approveMatch: (matchId: string, isApproved?: boolean) => void;
  rejectMatch: (matchId: string) => void;
  approveLiveScore: (matchId: string, isApproved?: boolean) => void;

  // Direct Live Score & Result Submission
  updateLiveScoreDirectly: (
    matchId: string,
    data: {
      teamAScore?: { runs: number; wickets: number; overs: number; ballsInCurrentOver?: number };
      teamBScore?: { runs: number; wickets: number; overs: number; ballsInCurrentOver?: number };
      currentInnings?: 1 | 2;
      status?: MatchStatus;
      result?: string;
      winnerTeamId?: string;
      playerOfTheMatchName?: string;
    }
  ) => void;
  submitMatchResult: (
    matchId: string,
    resultData: {
      winnerTeamId?: string;
      resultText: string;
      playerOfTheMatchName?: string;
      teamAScore: { runs: number; wickets: number; overs: number };
      teamBScore: { runs: number; wickets: number; overs: number };
    }
  ) => void;

  recordBall: (matchId: string, ball: Omit<BallEvent, 'id' | 'timestamp'>) => void;
  undoBall: (matchId: string) => void;
  finishInningsOrMatch: (matchId: string, resultMessage?: string, winnerTeamId?: string) => void;

  addTournament: (tournament: Omit<Tournament, 'id' | 'createdAt'>) => void;
  updateTournament: (id: string, data: Partial<Tournament>) => void;
  deleteTournament: (id: string) => void;
  updatePlayer: (id: string, data: Partial<Player>) => void;
  deletePlayer: (id: string) => void;
  updateTeam: (id: string, data: Partial<Team>) => void;
  deleteTeam: (id: string) => void;
  updateMatch: (id: string, data: Partial<Match>) => void;
  deleteMatch: (id: string) => void;
  resetMatchScore: (matchId: string) => void;
  addAnnouncement: (announcement: Omit<Announcement, 'id' | 'createdAt'>) => void;
  deleteAnnouncement: (id: string) => void;
  updateSiteSettings: (settings: Partial<SiteSettings>) => void;
  markNotificationRead: (id: string) => void;
  clearAllNotifications: () => void;
  deleteEntity: (type: 'team' | 'player' | 'match' | 'tournament', id: string) => void;

  // Toast
  activeToast: { title: string; message: string; type?: 'info' | 'success' | 'warning' } | null;
  showToast: (title: string, message: string, type?: 'info' | 'success' | 'warning') => void;
  clearAllData: () => void;
}

const CLEAN_SLATE_VERSION = 'acb_clean_v5';

// Wipe any legacy demo data from localStorage on load if clean slate version hasn't been set
if (typeof window !== 'undefined') {
  const version = localStorage.getItem('acb_clean_version');
  if (version !== CLEAN_SLATE_VERSION) {
    localStorage.removeItem('acb_teams');
    localStorage.removeItem('acb_players');
    localStorage.removeItem('acb_matches');
    localStorage.removeItem('acb_tournaments');
    localStorage.removeItem('acb_announcements');
    localStorage.removeItem('acb_notifications');
    localStorage.removeItem('acb_transfers');
    localStorage.setItem('acb_clean_version', CLEAN_SLATE_VERSION);
  }
}

const ACBContext = createContext<ACBContextType | undefined>(undefined);

export const ACBProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem('acb_theme') as 'dark' | 'light') || 'dark';
  });

  const [teams, setTeams] = useState<Team[]>(() => {
    const saved = localStorage.getItem('acb_teams');
    return saved ? JSON.parse(saved) : INITIAL_TEAMS;
  });

  const [players, setPlayers] = useState<Player[]>(() => {
    const saved = localStorage.getItem('acb_players');
    return saved ? JSON.parse(saved) : calculatePlayerRankings(INITIAL_PLAYERS);
  });

  const [matches, setMatches] = useState<Match[]>(() => {
    const saved = localStorage.getItem('acb_matches');
    return saved ? JSON.parse(saved) : INITIAL_MATCHES;
  });

  const [tournaments, setTournaments] = useState<Tournament[]>(() => {
    const saved = localStorage.getItem('acb_tournaments');
    return saved ? JSON.parse(saved) : INITIAL_TOURNAMENTS;
  });

  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    const saved = localStorage.getItem('acb_announcements');
    return saved ? JSON.parse(saved) : INITIAL_ANNOUNCEMENTS;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem('acb_notifications');
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  const [transferRequests, setTransferRequests] = useState<TransferRequest[]>(() => {
    const saved = localStorage.getItem('acb_transfers');
    return saved ? JSON.parse(saved) : INITIAL_TRANSFERS;
  });

  const [siteSettings, setSiteSettings] = useState<SiteSettings>(() => {
    const saved = localStorage.getItem('acb_settings');
    return saved ? JSON.parse(saved) : INITIAL_SETTINGS;
  });

  const [activeToast, setActiveToast] = useState<{ title: string; message: string; type?: 'info' | 'success' | 'warning' } | null>(null);

  const showToast = (title: string, message: string, type: 'info' | 'success' | 'warning' = 'info') => {
    setActiveToast({ title, message, type });
    setTimeout(() => setActiveToast(null), 4000);
  };

  const clearAllData = () => {
    setTeams([]);
    setPlayers([]);
    setMatches([]);
    setTournaments([]);
    setAnnouncements([]);
    setNotifications([]);
    setTransferRequests([]);
    localStorage.removeItem('acb_teams');
    localStorage.removeItem('acb_players');
    localStorage.removeItem('acb_matches');
    localStorage.removeItem('acb_tournaments');
    localStorage.removeItem('acb_announcements');
    localStorage.removeItem('acb_notifications');
    localStorage.removeItem('acb_transfers');
    showToast('Clean Slate Active', 'All demo teams, players, matches, and tournaments cleared.', 'success');
  };

  useEffect(() => {
    localStorage.setItem('acb_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('acb_teams', JSON.stringify(teams));
  }, [teams]);

  useEffect(() => {
    localStorage.setItem('acb_players', JSON.stringify(players));
  }, [players]);

  useEffect(() => {
    localStorage.setItem('acb_matches', JSON.stringify(matches));
  }, [matches]);

  useEffect(() => {
    localStorage.setItem('acb_tournaments', JSON.stringify(tournaments));
  }, [tournaments]);

  useEffect(() => {
    localStorage.setItem('acb_announcements', JSON.stringify(announcements));
  }, [announcements]);

  useEffect(() => {
    localStorage.setItem('acb_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('acb_transfers', JSON.stringify(transferRequests));
  }, [transferRequests]);

  useEffect(() => {
    localStorage.setItem('acb_settings', JSON.stringify(siteSettings));
  }, [siteSettings]);

  useEffect(() => {
    localStorage.setItem('acb_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Push realtime notification
  const pushNotification = (
    title: string,
    message: string,
    type: NotificationItem['type'],
    link?: string
  ) => {
    const notif: NotificationItem = {
      id: `notif_${Date.now()}`,
      title,
      message,
      type,
      read: false,
      createdAt: new Date().toISOString(),
      link,
    };
    setNotifications((prev) => [notif, ...prev]);
    showToast(title, message, 'info');
    realtimeHub.emit('notification', notif);
  };

  // Add Team with Unique Name & Short Code Validation
  const addTeam = (teamData: Omit<Team, 'id' | 'createdAt' | 'status' | 'followersCount' | 'matchesPlayed' | 'wins' | 'losses' | 'ties' | 'netRunRate'>): boolean => {
    const trimmedName = teamData.name.trim().toLowerCase();
    const trimmedShort = teamData.shortName?.trim().toLowerCase();

    // Check if team with same name or shortCode already exists
    const duplicate = teams.find(
      (t) =>
        t.name.trim().toLowerCase() === trimmedName ||
        (trimmedShort && t.shortName?.trim().toLowerCase() === trimmedShort)
    );

    if (duplicate) {
      showToast(
        'Team Name Already Exists',
        `Azad Cricket Board par "${duplicate.name}" (${duplicate.shortName}) name se team pehle se registered hai. Barah-e-karam koi mukhtalif name rakhein.`,
        'warning'
      );
      return false;
    }

    const newTeam: Team = {
      ...teamData,
      id: `team_${Date.now()}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
      followersCount: 0,
      matchesPlayed: 0,
      wins: 0,
      losses: 0,
      ties: 0,
      netRunRate: 0,
    };
    setTeams((prev) => [...prev, newTeam]);
    pushNotification(
      'New Team Registration',
      `Team "${newTeam.name}" registration submitted for admin approval.`,
      'approval'
    );
    showToast('Team Submitted', `Team "${newTeam.name}" registration submitted successfully.`, 'success');
    return true;
  };

  const approveTeam = (teamId: string, isApproved: boolean = true) => {
    setTeams((prev) =>
      prev.map((t) =>
        t.id === teamId ? { ...t, status: isApproved ? 'approved' : 'rejected' } : t
      )
    );
    const target = teams.find((t) => t.id === teamId);
    if (target) {
      showToast(
        isApproved ? 'Team Approved' : 'Team Rejected',
        `Team "${target.name}" is now ${isApproved ? 'Approved & Public' : 'Declined'}.`,
        isApproved ? 'success' : 'info'
      );
      pushNotification(
        isApproved ? 'Team Approved' : 'Team Registration Declined',
        `Team "${target.name}" has been ${isApproved ? 'approved and is now public!' : 'declined by Admin.'}`,
        'team'
      );
    }
  };

  const rejectTeam = (teamId: string) => {
    approveTeam(teamId, false);
  };

  const followTeam = (teamId: string) => {
    setTeams((prev) =>
      prev.map((t) =>
        t.id === teamId ? { ...t, followersCount: t.followersCount + 1 } : t
      )
    );
    showToast('Success', 'You are now following this team!', 'success');
  };

  // Add Player
  const addPlayer = (playerData: Omit<Player, 'id' | 'createdAt' | 'status' | 'matches' | 'innings' | 'runs' | 'ballsFaced' | 'average' | 'strikeRate' | 'highestScore' | 'isHighestNotOut' | 'hundreds' | 'fifties' | 'ducks' | 'fours' | 'sixes' | 'wickets' | 'oversBowled' | 'runsConceded' | 'bowlingAverage' | 'economy' | 'maidens' | 'bestBowlingRuns' | 'bestBowlingWickets' | 'catches' | 'stumpings' | 'runOuts'>) => {
    const newPlayer: Player = {
      ...playerData,
      id: `ply_${Date.now()}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
      matches: 0,
      innings: 0,
      runs: 0,
      ballsFaced: 0,
      average: 0,
      strikeRate: 0,
      highestScore: 0,
      isHighestNotOut: false,
      hundreds: 0,
      fifties: 0,
      ducks: 0,
      fours: 0,
      sixes: 0,
      wickets: 0,
      oversBowled: 0,
      runsConceded: 0,
      bowlingAverage: 0,
      economy: 0,
      maidens: 0,
      bestBowlingRuns: 0,
      bestBowlingWickets: 0,
      catches: 0,
      stumpings: 0,
      runOuts: 0,
    };
    setPlayers((prev) => calculatePlayerRankings([...prev, newPlayer]));
    pushNotification(
      'Player Registration Request',
      `Player "${newPlayer.name}" submitted profile for admin verification.`,
      'approval'
    );
  };

  const approvePlayer = (playerId: string, isApproved: boolean = true) => {
    setPlayers((prev) =>
      calculatePlayerRankings(
        prev.map((p) =>
          p.id === playerId ? { ...p, status: isApproved ? 'approved' : 'rejected' } : p
        )
      )
    );
    const p = players.find((pl) => pl.id === playerId);
    if (p) {
      showToast(
        isApproved ? 'Player Approved' : 'Player Rejected',
        `Player "${p.name}" status updated to ${isApproved ? 'Approved' : 'Declined'}.`,
        isApproved ? 'success' : 'info'
      );
      pushNotification(
        isApproved ? 'Player Approved' : 'Player Verification Declined',
        `Player "${p.name}" status updated to ${isApproved ? 'Approved' : 'Declined'}.`,
        'player'
      );
    }
  };

  const rejectPlayer = (playerId: string) => {
    approvePlayer(playerId, false);
  };

  // Player Transfer System
  const requestPlayerTransfer = (
    data: Omit<TransferRequest, 'id' | 'requestDate' | 'status'>
  ) => {
    const newRequest: TransferRequest = {
      ...data,
      id: `trf_${Date.now()}`,
      requestDate: new Date().toISOString(),
      status: 'pending',
    };

    setTransferRequests((prev) => [newRequest, ...prev]);

    showToast(
      'Transfer Request Submitted',
      `Transfer request for ${newRequest.playerName} to ${newRequest.toTeamName} submitted for Admin Approval.`,
      'info'
    );

    pushNotification(
      'Player Transfer Request Pending',
      `${newRequest.requestedByName} requested transfer of "${newRequest.playerName}" from ${newRequest.fromTeamName || 'Free Agent'} to "${newRequest.toTeamName}".`,
      'transfer'
    );
  };

  const approvePlayerTransfer = (
    requestId: string,
    adminId: string = 'admin',
    adminName: string = 'ACB Official Admin'
  ) => {
    const req = transferRequests.find((r) => r.id === requestId);
    if (!req) return;

    // 1. Update transfer request status
    setTransferRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'approved',
              reviewDate: new Date().toISOString(),
              reviewedByAdminId: adminId,
              reviewedByAdminName: adminName,
            }
          : r
      )
    );

    // 2. Transfer the player to new team
    setPlayers((prev) =>
      calculatePlayerRankings(
        prev.map((p) => {
          if (p.id === req.playerId) {
            const previousTeams = p.previousTeams ? [...p.previousTeams] : [];
            if (p.teamId && p.teamName) {
              previousTeams.push({
                teamId: p.teamId,
                teamName: p.teamName,
                year: new Date().getFullYear().toString(),
              });
            }
            return {
              ...p,
              teamId: req.toTeamId,
              teamName: req.toTeamName,
              previousTeams,
            };
          }
          return p;
        })
      )
    );

    showToast(
      'Transfer Approved & Player Transferred!',
      `${req.playerName} is now officially registered with ${req.toTeamName}!`,
      'success'
    );

    pushNotification(
      'Official Player Transfer Approved',
      `🚨 OFFICIAL TRANSFER: ${req.playerName} has officially transferred from ${req.fromTeamName || 'Free Agent'} to ${req.toTeamName}!`,
      'transfer'
    );
  };

  const rejectPlayerTransfer = (
    requestId: string,
    rejectionReason?: string,
    adminId: string = 'admin',
    adminName: string = 'ACB Official Admin'
  ) => {
    const req = transferRequests.find((r) => r.id === requestId);
    if (!req) return;

    setTransferRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'rejected',
              rejectionReason: rejectionReason || 'Transfer request declined by Admin',
              reviewDate: new Date().toISOString(),
              reviewedByAdminId: adminId,
              reviewedByAdminName: adminName,
            }
          : r
      )
    );

    showToast(
      'Transfer Request Rejected',
      `Transfer request for ${req.playerName} to ${req.toTeamName} was rejected.`,
      'warning'
    );

    pushNotification(
      'Transfer Request Declined',
      `Transfer request for ${req.playerName} to ${req.toTeamName} was rejected by ACB Admin.`,
      'transfer'
    );
  };

  const deleteTransferRequest = (requestId: string) => {
    setTransferRequests((prev) => prev.filter((r) => r.id !== requestId));
    showToast('Transfer Record Removed', 'Transfer request removed from history.', 'info');
  };

  // Add Match
  const addMatch = (matchData: Omit<Match, 'id' | 'createdAt' | 'status' | 'currentInnings' | 'balls'>) => {
    const newMatch: Match = {
      ...matchData,
      id: `match_${Date.now()}`,
      status: 'pending_approval',
      currentInnings: 1,
      createdAt: new Date().toISOString(),
      balls: [],
      teamAScore: {
        teamId: matchData.teamAId,
        teamName: matchData.teamAName,
        runs: 0,
        wickets: 0,
        overs: 0,
        ballsInCurrentOver: 0,
        extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0, penalty: 0 },
        battingCard: [],
        bowlingCard: [],
        fallOfWickets: [],
        partnerships: [],
      },
      teamBScore: {
        teamId: matchData.teamBId,
        teamName: matchData.teamBName,
        runs: 0,
        wickets: 0,
        overs: 0,
        ballsInCurrentOver: 0,
        extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0, penalty: 0 },
        battingCard: [],
        bowlingCard: [],
        fallOfWickets: [],
        partnerships: [],
      }
    };

    setMatches((prev) => [newMatch, ...prev]);
    pushNotification(
      'Match Creation Submitted',
      `Match "${newMatch.teamAName} vs ${newMatch.teamBName}" submitted for Admin authorization.`,
      'approval'
    );
  };

  const approveMatch = (matchId: string, isApproved: boolean = true) => {
    setMatches((prev) =>
      prev.map((m) =>
        m.id === matchId
          ? { ...m, status: isApproved ? 'upcoming' : 'cancelled' }
          : m
      )
    );
    const m = matches.find((mt) => mt.id === matchId);
    if (m) {
      showToast(
        isApproved ? 'Match Scheduled' : 'Match Rejected',
        `Fixture "${m.teamAName} vs ${m.teamBName}" is now ${isApproved ? 'Official & Scheduled' : 'Declined'}.`,
        isApproved ? 'success' : 'info'
      );
      pushNotification(
        isApproved ? 'Match Approved' : 'Match Declined',
        `Fixture "${m.teamAName} vs ${m.teamBName}" is now ${isApproved ? 'Official & Scheduled' : 'Declined'}.`,
        'match'
      );
    }
  };

  const rejectMatch = (matchId: string) => {
    approveMatch(matchId, false);
  };

  const approveLiveScore = (matchId: string, isApproved: boolean = true) => {
    setMatches((prev) =>
      prev.map((m) => {
        if (m.id !== matchId) return m;
        return {
          ...m,
          status: isApproved ? 'completed' : 'live',
        };
      })
    );

    const m = matches.find((mt) => mt.id === matchId);
    if (m) {
      if (isApproved) {
        showToast('Official Scorecard Approved', `Result declared for "${m.teamAName} vs ${m.teamBName}"`, 'success');
        pushNotification(
          'Match Result Official!',
          `Official Scorecard for "${m.teamAName} vs ${m.teamBName}" approved. Result: ${m.result || 'Match Completed'}`,
          'match',
          m.id
        );
        // Auto update player statistics
        updateStatsFromCompletedMatch(m);
      } else {
        showToast('Match Set Live', `Match "${m.teamAName} vs ${m.teamBName}" returned to live scoring mode`, 'info');
      }
    }
  };

  // Helper to update player and team lifetime stats from an approved match
  const updateStatsFromCompletedMatch = (m: Match) => {
    if (!m.teamAScore || !m.teamBScore) return;

    // Update team records
    setTeams((prev) =>
      prev.map((t) => {
        let isTeamA = t.id === m.teamAId;
        let isTeamB = t.id === m.teamBId;
        if (!isTeamA && !isTeamB) return t;

        const isWin = m.winnerTeamId === t.id;
        const isTie = !m.winnerTeamId;

        return {
          ...t,
          matchesPlayed: t.matchesPlayed + 1,
          wins: t.wins + (isWin ? 1 : 0),
          losses: t.losses + (!isWin && !isTie ? 1 : 0),
          ties: t.ties + (isTie ? 1 : 0),
        };
      })
    );
  };

  // Compute Innings Score from list of ball events
  const computeInningsScore = (
    teamId: string,
    teamName: string,
    ballsForInnings: BallEvent[]
  ): InningScore => {
    // Sort balls chronologically (oldest first)
    const chronologicalBalls = [...ballsForInnings].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    let runs = 0;
    let wickets = 0;
    let overs = 0;
    let ballsInCurrentOver = 0;

    const extras = {
      wides: 0,
      noBalls: 0,
      byes: 0,
      legByes: 0,
      penalty: 0,
    };

    const battingMap = new Map<string, BattingEntry>();
    const bowlingMap = new Map<string, BowlingEntry>();
    const fallOfWickets: FallOfWicket[] = [];
    const partnerships: Partnership[] = [];

    let currentPartnerRuns = 0;
    let currentPartnerBalls = 0;
    let activeP1 = '';
    let activeP2 = '';

    for (const b of chronologicalBalls) {
      const isWide = b.extraType === 'wide';
      const isNoBall = b.extraType === 'no_ball';
      const isBye = b.extraType === 'bye';
      const isLegBye = b.extraType === 'leg_bye';
      const isLegalBall = !isWide && !isNoBall;

      let runsOffBat = 0;
      let extraRunsForTotal = 0;

      if (isWide) {
        const wideTotal = 1 + (b.extraRuns || 0);
        extras.wides += wideTotal;
        extraRunsForTotal = wideTotal;
      } else if (isNoBall) {
        extras.noBalls += 1;
        runsOffBat = b.runs || 0;
        extraRunsForTotal = 1 + (b.extraRuns || 0);
      } else if (isBye) {
        const byeTotal = b.extraRuns > 0 ? b.extraRuns : b.runs;
        extras.byes += byeTotal;
        extraRunsForTotal = byeTotal;
      } else if (isLegBye) {
        const legByeTotal = b.extraRuns > 0 ? b.extraRuns : b.runs;
        extras.legByes += legByeTotal;
        extraRunsForTotal = legByeTotal;
      } else {
        runsOffBat = b.runs || 0;
      }

      const ballTotalRuns = runsOffBat + extraRunsForTotal;
      runs += ballTotalRuns;

      // Legal Ball Over Counter
      if (isLegalBall) {
        ballsInCurrentOver += 1;
        if (ballsInCurrentOver >= 6) {
          overs += 1;
          ballsInCurrentOver = 0;
        }
      }

      // Partnership
      currentPartnerRuns += ballTotalRuns;
      if (isLegalBall) currentPartnerBalls += 1;
      activeP1 = b.strikerName;
      activeP2 = b.nonStrikerName;

      // Wickets
      if (b.isWicket) {
        wickets += 1;
        const overDecimal = overs + (ballsInCurrentOver > 0 ? ballsInCurrentOver / 10 : 0);
        fallOfWickets.push({
          wicketNumber: wickets,
          score: runs,
          over: Number(overDecimal.toFixed(1)),
          playerName: b.outPlayerName || b.strikerName,
        });

        partnerships.push({
          player1Name: b.strikerName,
          player2Name: b.nonStrikerName,
          runs: currentPartnerRuns,
          balls: currentPartnerBalls,
        });
        currentPartnerRuns = 0;
        currentPartnerBalls = 0;
      }

      // Update Striker
      if (b.strikerId) {
        let striker = battingMap.get(b.strikerId);
        if (!striker) {
          striker = {
            playerId: b.strikerId,
            playerName: b.strikerName,
            runs: 0,
            balls: 0,
            fours: 0,
            sixes: 0,
            strikeRate: 0,
            isOut: false,
            isBatting: true,
            isStriker: true,
          };
          battingMap.set(b.strikerId, striker);
        }
        striker.isStriker = true;
        striker.isBatting = !striker.isOut;

        if (!isWide) {
          if (!isBye && !isLegBye) {
            striker.runs += runsOffBat;
            if (runsOffBat === 4) striker.fours += 1;
            if (runsOffBat === 6) striker.sixes += 1;
          }
          if (isLegalBall) {
            striker.balls += 1;
          }
          striker.strikeRate = striker.balls > 0 ? Number(((striker.runs / striker.balls) * 100).toFixed(1)) : 0;
        }

        if (b.isWicket && (b.outPlayerId === b.strikerId || !b.outPlayerId)) {
          striker.isOut = true;
          striker.isBatting = false;
          striker.isStriker = false;
          striker.dismissalType =
            b.wicketType === 'bowled'
              ? `b ${b.bowlerName}`
              : b.wicketType === 'caught'
              ? `c ${b.fielderName || 'fielder'} b ${b.bowlerName}`
              : b.wicketType === 'lbw'
              ? `lbw b ${b.bowlerName}`
              : b.wicketType === 'run_out'
              ? `run out (${b.fielderName || 'fielder'})`
              : b.wicketType === 'stumped'
              ? `st ${b.fielderName || 'keeper'} b ${b.bowlerName}`
              : `${b.wicketType} b ${b.bowlerName}`;
        }
      }

      // Update Non-Striker
      if (b.nonStrikerId) {
        let nonStriker = battingMap.get(b.nonStrikerId);
        if (!nonStriker) {
          nonStriker = {
            playerId: b.nonStrikerId,
            playerName: b.nonStrikerName,
            runs: 0,
            balls: 0,
            fours: 0,
            sixes: 0,
            strikeRate: 0,
            isOut: false,
            isBatting: true,
            isStriker: false,
          };
          battingMap.set(b.nonStrikerId, nonStriker);
        }
        nonStriker.isStriker = false;
        nonStriker.isBatting = !nonStriker.isOut;

        if (b.isWicket && b.outPlayerId === b.nonStrikerId) {
          nonStriker.isOut = true;
          nonStriker.isBatting = false;
          nonStriker.isStriker = false;
          nonStriker.dismissalType = `run out (${b.fielderName || 'fielder'})`;
        }
      }

      // Update Bowler
      if (b.bowlerId) {
        let bowler = bowlingMap.get(b.bowlerId);
        if (!bowler) {
          bowler = {
            playerId: b.bowlerId,
            playerName: b.bowlerName,
            overs: 0,
            ballsInOver: 0,
            maidens: 0,
            runsConceded: 0,
            wickets: 0,
            economy: 0,
            wides: 0,
            noBalls: 0,
            isCurrentBowler: true,
          };
          bowlingMap.set(b.bowlerId, bowler);
        }

        let bowlerConceded = 0;
        if (isWide) bowlerConceded = 1 + (b.extraRuns || 0);
        else if (isNoBall) bowlerConceded = 1 + runsOffBat;
        else if (!isBye && !isLegBye) bowlerConceded = runsOffBat;

        bowler.runsConceded += bowlerConceded;

        if (isLegalBall) {
          bowler.ballsInOver += 1;
          if (bowler.ballsInOver >= 6) {
            bowler.overs += 1;
            bowler.ballsInOver = 0;
          }
        }

        if (isWide) bowler.wides += 1;
        if (isNoBall) bowler.noBalls += 1;

        if (b.isWicket && b.wicketType !== 'run_out' && b.wicketType !== 'retired_hurt') {
          bowler.wickets += 1;
        }

        const totalBowlerOvers = bowler.overs + bowler.ballsInOver / 6;
        bowler.economy = totalBowlerOvers > 0 ? Number((bowler.runsConceded / totalBowlerOvers).toFixed(2)) : 0;
      }
    }

    // Calculate maidens per bowler
    const bowlerOversMap = new Map<string, Map<number, { legalBalls: number; runs: number }>>();
    for (const b of chronologicalBalls) {
      if (!b.bowlerId) continue;
      let bMap = bowlerOversMap.get(b.bowlerId);
      if (!bMap) {
        bMap = new Map();
        bowlerOversMap.set(b.bowlerId, bMap);
      }
      const overNum = b.overNumber;
      let overData = bMap.get(overNum);
      if (!overData) {
        overData = { legalBalls: 0, runs: 0 };
        bMap.set(overNum, overData);
      }
      const isLegal = b.extraType !== 'wide' && b.extraType !== 'no_ball';
      if (isLegal) overData.legalBalls += 1;

      let runsConceded = 0;
      if (b.extraType === 'wide') runsConceded = 1 + (b.extraRuns || 0);
      else if (b.extraType === 'no_ball') runsConceded = 1 + (b.runs || 0);
      else if (b.extraType === 'none') runsConceded = b.runs || 0;

      overData.runs += runsConceded;
    }

    for (const [bowlerId, bMap] of bowlerOversMap.entries()) {
      const bowler = bowlingMap.get(bowlerId);
      if (bowler) {
        let maidens = 0;
        for (const overData of bMap.values()) {
          if (overData.legalBalls === 6 && overData.runs === 0) {
            maidens += 1;
          }
        }
        bowler.maidens = maidens;
      }
    }

    if (currentPartnerRuns > 0 || currentPartnerBalls > 0) {
      partnerships.push({
        player1Name: activeP1 || 'Batsman 1',
        player2Name: activeP2 || 'Batsman 2',
        runs: currentPartnerRuns,
        balls: currentPartnerBalls,
      });
    }

    return {
      teamId,
      teamName,
      runs,
      wickets,
      overs,
      ballsInCurrentOver,
      extras,
      battingCard: Array.from(battingMap.values()),
      bowlingCard: Array.from(bowlingMap.values()),
      fallOfWickets,
      partnerships,
    };
  };

  // Ball-by-ball scoring computation engine
  const recordBall = (matchId: string, ballData: Omit<BallEvent, 'id' | 'timestamp'>) => {
    const ballEvent: BallEvent = {
      ...ballData,
      id: `ball_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
    };

    setMatches((prevMatches) =>
      prevMatches.map((match) => {
        if (match.id !== matchId) return match;

        const currentInning = match.currentInnings;
        const currentInningsBalls = [ballEvent, ...match.balls.filter((b) => b.innings === currentInning)];
        const otherInningsBalls = match.balls.filter((b) => b.innings !== currentInning);

        const teamId = currentInning === 1 ? match.teamAId : match.teamBId;
        const teamName = currentInning === 1 ? match.teamAName : match.teamBName;

        const newInningScore = computeInningsScore(teamId, teamName, currentInningsBalls);

        const updatedMatch: Match = {
          ...match,
          status: 'live',
          teamAScore: currentInning === 1 ? newInningScore : match.teamAScore,
          teamBScore: currentInning === 2 ? newInningScore : match.teamBScore,
          balls: [ballEvent, ...match.balls],
        };

        realtimeHub.emit('ballScored', { matchId, ball: ballEvent, match: updatedMatch });
        return updatedMatch;
      })
    );
  };

  // Undo previous ball
  const undoBall = (matchId: string) => {
    setMatches((prevMatches) =>
      prevMatches.map((match) => {
        if (match.id !== matchId) return match;

        const currentInning = match.currentInnings;
        const currentInningsBalls = match.balls.filter((b) => b.innings === currentInning);

        if (currentInningsBalls.length === 0) {
          showToast('Cannot Undo', 'No balls recorded yet in this innings.', 'warning');
          return match;
        }

        // Remove the latest ball event from current innings
        const remainingCurrentBalls = currentInningsBalls.slice(1);
        const otherInningsBalls = match.balls.filter((b) => b.innings !== currentInning);

        const teamId = currentInning === 1 ? match.teamAId : match.teamBId;
        const teamName = currentInning === 1 ? match.teamAName : match.teamBName;

        const recalculatedScore = computeInningsScore(teamId, teamName, remainingCurrentBalls);

        const updatedMatch: Match = {
          ...match,
          teamAScore: currentInning === 1 ? recalculatedScore : match.teamAScore,
          teamBScore: currentInning === 2 ? recalculatedScore : match.teamBScore,
          balls: [...remainingCurrentBalls, ...otherInningsBalls],
        };

        showToast('Undo Successful', 'Previous ball reverted completely.', 'info');
        realtimeHub.emit('ballScored', { matchId, ball: null, match: updatedMatch });
        return updatedMatch;
      })
    );
  };

  // Direct Live Score Update (Easy live score writing)
  const updateLiveScoreDirectly = (
    matchId: string,
    data: {
      teamAScore?: { runs: number; wickets: number; overs: number; ballsInCurrentOver?: number };
      teamBScore?: { runs: number; wickets: number; overs: number; ballsInCurrentOver?: number };
      currentInnings?: 1 | 2;
      status?: MatchStatus;
      result?: string;
      winnerTeamId?: string;
      playerOfTheMatchName?: string;
    }
  ) => {
    setMatches((prev) =>
      prev.map((m) => {
        if (m.id !== matchId) return m;

        const newTeamAScore: InningScore = {
          teamId: m.teamAId,
          teamName: m.teamAName,
          runs: data.teamAScore ? data.teamAScore.runs : (m.teamAScore?.runs || 0),
          wickets: data.teamAScore ? data.teamAScore.wickets : (m.teamAScore?.wickets || 0),
          overs: data.teamAScore ? data.teamAScore.overs : (m.teamAScore?.overs || 0),
          ballsInCurrentOver: data.teamAScore ? (data.teamAScore.ballsInCurrentOver || 0) : (m.teamAScore?.ballsInCurrentOver || 0),
          extras: m.teamAScore?.extras || { wides: 0, noBalls: 0, byes: 0, legByes: 0, penalty: 0 },
          battingCard: m.teamAScore?.battingCard || [],
          bowlingCard: m.teamAScore?.bowlingCard || [],
          fallOfWickets: m.teamAScore?.fallOfWickets || [],
          partnerships: m.teamAScore?.partnerships || [],
        };

        const newTeamBScore: InningScore = {
          teamId: m.teamBId,
          teamName: m.teamBName,
          runs: data.teamBScore ? data.teamBScore.runs : (m.teamBScore?.runs || 0),
          wickets: data.teamBScore ? data.teamBScore.wickets : (m.teamBScore?.wickets || 0),
          overs: data.teamBScore ? data.teamBScore.overs : (m.teamBScore?.overs || 0),
          ballsInCurrentOver: data.teamBScore ? (data.teamBScore.ballsInCurrentOver || 0) : (m.teamBScore?.ballsInCurrentOver || 0),
          extras: m.teamBScore?.extras || { wides: 0, noBalls: 0, byes: 0, legByes: 0, penalty: 0 },
          battingCard: m.teamBScore?.battingCard || [],
          bowlingCard: m.teamBScore?.bowlingCard || [],
          fallOfWickets: m.teamBScore?.fallOfWickets || [],
          partnerships: m.teamBScore?.partnerships || [],
        };

        const updated: Match = {
          ...m,
          status: data.status || 'live',
          currentInnings: data.currentInnings || m.currentInnings,
          teamAScore: newTeamAScore,
          teamBScore: newTeamBScore,
          result: data.result !== undefined ? data.result : m.result,
          winnerTeamId: data.winnerTeamId !== undefined ? data.winnerTeamId : m.winnerTeamId,
          playerOfTheMatchName: data.playerOfTheMatchName !== undefined ? data.playerOfTheMatchName : m.playerOfTheMatchName,
        };

        realtimeHub.emit('ballScored', { matchId, ball: null, match: updated });
        return updated;
      })
    );
  };

  // Submit Official Match Result to ACB Board System
  const submitMatchResult = (
    matchId: string,
    resultData: {
      winnerTeamId?: string;
      resultText: string;
      playerOfTheMatchName?: string;
      teamAScore: { runs: number; wickets: number; overs: number };
      teamBScore: { runs: number; wickets: number; overs: number };
    }
  ) => {
    const m = matches.find((mt) => mt.id === matchId);
    if (!m) return;

    const finalTeamAScore: InningScore = {
      teamId: m.teamAId,
      teamName: m.teamAName,
      runs: resultData.teamAScore.runs,
      wickets: resultData.teamAScore.wickets,
      overs: resultData.teamAScore.overs,
      ballsInCurrentOver: 0,
      extras: m.teamAScore?.extras || { wides: 0, noBalls: 0, byes: 0, legByes: 0, penalty: 0 },
      battingCard: m.teamAScore?.battingCard || [],
      bowlingCard: m.teamAScore?.bowlingCard || [],
      fallOfWickets: m.teamAScore?.fallOfWickets || [],
      partnerships: m.teamAScore?.partnerships || [],
    };

    const finalTeamBScore: InningScore = {
      teamId: m.teamBId,
      teamName: m.teamBName,
      runs: resultData.teamBScore.runs,
      wickets: resultData.teamBScore.wickets,
      overs: resultData.teamBScore.overs,
      ballsInCurrentOver: 0,
      extras: m.teamBScore?.extras || { wides: 0, noBalls: 0, byes: 0, legByes: 0, penalty: 0 },
      battingCard: m.teamBScore?.battingCard || [],
      bowlingCard: m.teamBScore?.bowlingCard || [],
      fallOfWickets: m.teamBScore?.fallOfWickets || [],
      partnerships: m.teamBScore?.partnerships || [],
    };

    const completedMatch: Match = {
      ...m,
      status: 'completed',
      result: resultData.resultText,
      winnerTeamId: resultData.winnerTeamId,
      playerOfTheMatchName: resultData.playerOfTheMatchName,
      teamAScore: finalTeamAScore,
      teamBScore: finalTeamBScore,
    };

    setMatches((prev) => prev.map((item) => (item.id === matchId ? completedMatch : item)));

    // Update team standings in ACB System
    setTeams((prev) =>
      prev.map((t) => {
        const isTeamA = t.id === m.teamAId;
        const isTeamB = t.id === m.teamBId;
        if (!isTeamA && !isTeamB) return t;

        const isWinner = resultData.winnerTeamId === t.id;
        const isTie = !resultData.winnerTeamId || resultData.winnerTeamId === 'tie';

        return {
          ...t,
          matchesPlayed: t.matchesPlayed + 1,
          wins: t.wins + (isWinner ? 1 : 0),
          losses: t.losses + (!isWinner && !isTie ? 1 : 0),
          ties: t.ties + (isTie ? 1 : 0),
        };
      })
    );

    showToast(
      'Match Result Submitted!',
      `Official Result added to Azad Cricket Board: ${resultData.resultText}`,
      'success'
    );

    pushNotification(
      'Match Result Declared',
      `Official Result for "${m.teamAName} vs ${m.teamBName}": ${resultData.resultText}`,
      'match',
      m.id
    );

    realtimeHub.emit('ballScored', { matchId, ball: null, match: completedMatch });
  };

  const finishInningsOrMatch = (matchId: string, resultMessage?: string, winnerTeamId?: string) => {
    setMatches((prev) =>
      prev.map((m) => {
        if (m.id !== matchId) return m;

        if (m.currentInnings === 1) {
          showToast('Innings Break', `${m.teamAName} completed Innings 1. Starting Innings 2!`, 'info');
          return {
            ...m,
            currentInnings: 2,
          };
        } else {
          // Innings 2 finished -> Set status to pending_approval for admin verification!
          showToast('Match Finished', 'Match score submitted to Admin for official approval.', 'success');
          pushNotification(
            'Live Match Finished (Pending Approval)',
            `Match between "${m.teamAName}" and "${m.teamBName}" is completed. Awaiting official Admin verification.`,
            'approval',
            m.id
          );
          return {
            ...m,
            status: 'pending_approval',
            result: resultMessage || 'Match Completed',
            winnerTeamId: winnerTeamId,
          };
        }
      })
    );
  };

  const addTournament = (tData: Omit<Tournament, 'id' | 'createdAt'>) => {
    const newTournament: Tournament = {
      ...tData,
      id: `tr_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setTournaments((prev) => [newTournament, ...prev]);
    pushNotification(
      'New Tournament Created',
      `Tournament "${newTournament.name}" officially registered.`,
      'tournament'
    );
  };

  const updateTournament = (id: string, data: Partial<Tournament>) => {
    setTournaments((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...data } : t))
    );
    showToast('Tournament Updated', 'Tournament details have been updated.', 'success');
  };

  const deleteTournament = (id: string) => {
    const target = tournaments.find((t) => t.id === id);
    setTournaments((prev) => prev.filter((t) => t.id !== id));
    showToast('Tournament Deleted', `Tournament "${target?.name || id}" has been removed.`, 'warning');
    pushNotification('Tournament Removed', `Tournament "${target?.name || id}" was deleted by Super Admin.`, 'tournament');
  };

  const updatePlayer = (id: string, data: Partial<Player>) => {
    setPlayers((prev) =>
      calculatePlayerRankings(
        prev.map((p) => (p.id === id ? { ...p, ...data } : p))
      )
    );
    showToast('Player Updated', 'Player record and stats updated.', 'success');
  };

  const deletePlayer = (id: string) => {
    const target = players.find((p) => p.id === id);
    setPlayers((prev) => calculatePlayerRankings(prev.filter((p) => p.id !== id)));
    showToast('Player Deleted', `Player "${target?.name || id}" removed from registry.`, 'warning');
  };

  const updateTeam = (id: string, data: Partial<Team>) => {
    setTeams((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...data } : t))
    );
    showToast('Team Updated', 'Team details have been updated.', 'success');
  };

  const deleteTeam = (id: string) => {
    const target = teams.find((t) => t.id === id);
    setTeams((prev) => prev.filter((t) => t.id !== id));
    showToast('Team Deleted', `Team "${target?.name || id}" has been deleted.`, 'warning');
  };

  const updateMatch = (id: string, data: Partial<Match>) => {
    setMatches((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...data } : m))
    );
    showToast('Match Updated', 'Match fixture details updated.', 'success');
  };

  const deleteMatch = (id: string) => {
    const target = matches.find((m) => m.id === id);
    setMatches((prev) => prev.filter((m) => m.id !== id));
    showToast('Match Deleted', `Match "${target?.teamAName} vs ${target?.teamBName}" deleted.`, 'warning');
  };

  const resetMatchScore = (matchId: string) => {
    setMatches((prev) =>
      prev.map((m) => {
        if (m.id !== matchId) return m;
        return {
          ...m,
          status: 'upcoming',
          currentInnings: 1,
          balls: [],
          result: undefined,
          winnerTeamId: undefined,
          playerOfTheMatchName: undefined,
          teamAScore: {
            teamId: m.teamAId,
            teamName: m.teamAName,
            runs: 0,
            wickets: 0,
            overs: 0,
            ballsInCurrentOver: 0,
            extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0, penalty: 0 },
            battingCard: [],
            bowlingCard: [],
            fallOfWickets: [],
            partnerships: [],
          },
          teamBScore: {
            teamId: m.teamBId,
            teamName: m.teamBName,
            runs: 0,
            wickets: 0,
            overs: 0,
            ballsInCurrentOver: 0,
            extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0, penalty: 0 },
            battingCard: [],
            bowlingCard: [],
            fallOfWickets: [],
            partnerships: [],
          },
        };
      })
    );
    showToast('Score Reset', 'Match score, wickets, and commentary reset to 0.', 'info');
  };

  const addAnnouncement = (aData: Omit<Announcement, 'id' | 'createdAt'>) => {
    const newAnn: Announcement = {
      ...aData,
      id: `ann_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setAnnouncements((prev) => [newAnn, ...prev]);
    pushNotification('Official Announcement', newAnn.title, 'announcement');
  };

  const deleteAnnouncement = (id: string) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    showToast('Announcement Removed', 'Announcement deleted.', 'info');
  };

  const updateSiteSettings = (settings: Partial<SiteSettings>) => {
    setSiteSettings((prev) => ({ ...prev, ...settings }));
    showToast('Success', 'Site settings updated successfully.', 'success');
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const deleteEntity = (type: 'team' | 'player' | 'match' | 'tournament', id: string) => {
    if (type === 'team') deleteTeam(id);
    if (type === 'player') deletePlayer(id);
    if (type === 'match') deleteMatch(id);
    if (type === 'tournament') deleteTournament(id);
  };

  return (
    <ACBContext.Provider
      value={{
        teams,
        players,
        matches,
        tournaments,
        announcements,
        notifications,
        transferRequests,
        siteSettings,
        theme,
        toggleTheme,
        addTeam,
        updateTeam,
        deleteTeam,
        approveTeam,
        rejectTeam,
        followTeam,
        addPlayer,
        updatePlayer,
        deletePlayer,
        approvePlayer,
        rejectPlayer,
        requestPlayerTransfer,
        approvePlayerTransfer,
        rejectPlayerTransfer,
        deleteTransferRequest,
        addMatch,
        updateMatch,
        deleteMatch,
        resetMatchScore,
        approveMatch,
        rejectMatch,
        approveLiveScore,
        updateLiveScoreDirectly,
        submitMatchResult,
        recordBall,
        undoBall,
        finishInningsOrMatch,
        addTournament,
        updateTournament,
        deleteTournament,
        addAnnouncement,
        deleteAnnouncement,
        updateSiteSettings,
        markNotificationRead,
        clearAllNotifications,
        deleteEntity,
        activeToast,
        showToast,
        clearAllData,
      }}
    >
      {children}
    </ACBContext.Provider>
  );
};

export const useACB = () => {
  const context = useContext(ACBContext);
  if (!context) throw new Error('useACB must be used within ACBProvider');
  return context;
};
