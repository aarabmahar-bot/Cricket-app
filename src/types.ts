export type UserRole = 'super_admin' | 'user';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
  phone?: string;
  createdAt: string;
  isApproved?: boolean;
  isVerified?: boolean;
}

export type CategoryType = 'T20' | 'ODI' | 'Test' | 'Club' | 'Corporate' | 'League';

export type TeamStatus = 'pending' | 'approved' | 'rejected';

export interface Team {
  id: string;
  name: string;
  shortName: string;
  logoUrl: string;
  city: string;
  category: CategoryType;
  captainId?: string;
  captainName?: string;
  viceCaptainId?: string;
  viceCaptainName?: string;
  contactNumber: string;
  description: string;
  ownerId: string;
  status: TeamStatus;
  createdAt: string;
  followersCount: number;
  matchesPlayed: number;
  wins: number;
  losses: number;
  ties: number;
  netRunRate: number;
}

export type PlayerRole = 'Batsman' | 'Bowler' | 'All Rounder' | 'Wicket Keeper';
export type BattingStyle = 'Right Hand Bat' | 'Left Hand Bat';
export type BowlingStyle =
  | 'Right Arm Fast'
  | 'Right Arm Medium'
  | 'Left Arm Fast'
  | 'Left Arm Spin'
  | 'Right Arm Off Spin'
  | 'Right Arm Leg Spin'
  | 'None';

export type TransferStatus = 'pending' | 'approved' | 'rejected';

export interface TransferRequest {
  id: string;
  playerId: string;
  playerName: string;
  playerPhoto: string;
  playerRole: PlayerRole;
  jerseyNumber?: number;
  fromTeamId?: string;
  fromTeamName?: string;
  fromTeamLogo?: string;
  toTeamId: string;
  toTeamName: string;
  toTeamLogo?: string;
  requestedByUserId: string;
  requestedByName: string;
  requestDate: string;
  status: TransferStatus;
  transferFee?: string;
  reason?: string;
  reviewDate?: string;
  reviewedByAdminId?: string;
  reviewedByAdminName?: string;
  rejectionReason?: string;
}

export type PlayerStatus = 'pending' | 'approved' | 'rejected';

export interface Player {
  id: string;
  name: string;
  photoUrl: string;
  age: number;
  dob: string;
  battingStyle: BattingStyle;
  bowlingStyle: BowlingStyle;
  role: PlayerRole;
  jerseyNumber: number;
  mobileNumber: string;
  address: string;
  teamId?: string;
  teamName?: string;
  status: PlayerStatus;
  userId: string;
  createdAt: string;
  bio?: string;
  previousTeams?: { teamId: string; teamName: string; year: string }[];

  // Lifetime Statistics
  matches: number;
  innings: number;
  runs: number;
  ballsFaced: number;
  average: number;
  strikeRate: number;
  highestScore: number;
  isHighestNotOut: boolean;
  hundreds: number;
  fifties: number;
  ducks: number;
  fours: number;
  sixes: number;

  // Bowling Statistics
  wickets: number;
  oversBowled: number;
  runsConceded: number;
  bowlingAverage: number;
  economy: number;
  maidens: number;
  bestBowlingRuns: number;
  bestBowlingWickets: number;

  // Fielding Statistics
  catches: number;
  stumpings: number;
  runOuts: number;

  // Rankings
  battingRank?: number;
  bowlingRank?: number;
  allRounderRank?: number;
  rankPoints?: number;
}

export type MatchStatus = 'upcoming' | 'live' | 'pending_approval' | 'completed' | 'cancelled';
export type MatchType = 'T20' | 'ODI' | 'Test' | '10-Over' | 'Friendly';
export type TossDecision = 'Bat' | 'Bowl';

export interface Match {
  id: string;
  teamAId: string;
  teamAName: string;
  teamALogo: string;
  teamBId: string;
  teamBName: string;
  teamBLogo: string;
  ground: string;
  date: string;
  time: string;
  overs: number;
  matchType: MatchType;
  tournamentId?: string;
  tournamentName?: string;
  umpires: string[];
  scorers: string[];
  tossWinnerId?: string;
  tossWinnerName?: string;
  tossDecision?: TossDecision;

  status: MatchStatus;
  createdByUserId: string;
  createdBy?: string;
  creatorEmail?: string;
  approvedByAdminId?: string;

  // Live and Final Scores
  currentInnings: 1 | 2;
  teamAScore?: InningScore;
  teamBScore?: InningScore;
  result?: string;
  winnerTeamId?: string;
  playerOfTheMatchId?: string;
  playerOfTheMatchName?: string;

  // Commentary & Ball Log
  balls: BallEvent[];
  createdAt: string;
}

export interface InningScore {
  teamId: string;
  teamName: string;
  runs: number;
  wickets: number;
  overs: number;
  ballsInCurrentOver: number;
  extras: {
    wides: number;
    noBalls: number;
    byes: number;
    legByes: number;
    penalty: number;
  };
  battingCard: BattingEntry[];
  bowlingCard: BowlingEntry[];
  fallOfWickets: FallOfWicket[];
  partnerships: Partnership[];
}

export interface BattingEntry {
  playerId: string;
  playerName: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  strikeRate: number;
  isOut: boolean;
  dismissalType?: string;
  bowlerName?: string;
  fielderName?: string;
  isBatting?: boolean;
  isStriker?: boolean;
}

export interface BowlingEntry {
  playerId: string;
  playerName: string;
  overs: number;
  ballsInOver: number;
  maidens: number;
  runsConceded: number;
  wickets: number;
  economy: number;
  wides: number;
  noBalls: number;
  isCurrentBowler?: boolean;
}

export interface FallOfWicket {
  wicketNumber: number;
  score: number;
  over: number;
  playerName: string;
}

export interface Partnership {
  player1Name: string;
  player2Name: string;
  runs: number;
  balls: number;
}

export type ExtraType = 'none' | 'wide' | 'no_ball' | 'bye' | 'leg_bye';
export type WicketType =
  | 'bowled'
  | 'caught'
  | 'lbw'
  | 'run_out'
  | 'stumped'
  | 'hit_wicket'
  | 'retired_hurt'
  | 'none';

export type ShotZone =
  | 'fine_leg'
  | 'square_leg'
  | 'mid_wicket'
  | 'long_on'
  | 'long_off'
  | 'cover'
  | 'point'
  | 'third_man';

export interface BallEvent {
  id: string;
  matchId: string;
  innings: 1 | 2;
  overNumber: number;
  ballNumber: number;
  strikerId: string;
  strikerName: string;
  nonStrikerId: string;
  nonStrikerName: string;
  bowlerId: string;
  bowlerName: string;
  runs: number;
  extraType: ExtraType;
  extraRuns: number;
  isWicket: boolean;
  wicketType: WicketType;
  outPlayerId?: string;
  outPlayerName?: string;
  fielderId?: string;
  fielderName?: string;
  shotZone?: ShotZone;
  commentary: string;
  timestamp: string;
}

export interface Tournament {
  id: string;
  name: string;
  logoUrl: string;
  bannerUrl: string;
  entryFee: number;
  startDate: string;
  endDate: string;
  venue: string;
  format: 'League' | 'Knockout' | 'League + Knockout';
  teamsCount: number;
  teamIds: string[];
  status: 'Upcoming' | 'Ongoing' | 'Completed';
  createdByUserId: string;
  createdAt: string;
}

export interface PointsTableEntry {
  teamId: string;
  teamName: string;
  teamLogo: string;
  played: number;
  won: number;
  lost: number;
  tied: number;
  noResult: number;
  points: number;
  runsScored: number;
  oversFaced: number;
  runsConceded: number;
  oversBowled: number;
  netRunRate: number;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: 'General' | 'Tournament' | 'Match' | 'Notice';
  authorName: string;
  createdAt: string;
  isPinned?: boolean;
}

export interface NotificationItem {
  id: string;
  userId?: string; // empty means broadcast
  title: string;
  message: string;
  type: 'team' | 'player' | 'match' | 'tournament' | 'announcement' | 'approval' | 'transfer';
  read: boolean;
  createdAt: string;
  link?: string;
}

export interface SiteSettings {
  websiteName: string;
  logoUrl: string;
  bannerUrl: string;
  theme: 'dark' | 'light' | 'system';
  contactEmail: string;
  contactPhone: string;
  socialLinks: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    youtube?: string;
  };
}
