import { Match, Team, UserProfile } from '../types';

/**
 * Strict Permission Check:
 * Only the user who scheduled the match (after admin approval) or Super Admin / assigned scorers
 * can score the match. Other viewers can only view the live scorecard.
 */
export const canUserScoreMatch = (
  match: Match,
  user: UserProfile | null,
  teams: Team[]
): boolean => {
  // If not logged in, cannot score (view-only)
  if (!user) return false;

  // If match is still pending admin approval, nobody can score it until approved
  if (match.status === 'pending_approval') {
    return false;
  }

  // 1. Super Admin or Primary Azad Cricket Board Owner (aarabmahar@gmail.com) has full scoring rights
  if (user.role === 'super_admin' || user.email?.toLowerCase() === 'aarabmahar@gmail.com') {
    return true;
  }

  // 2. The exact user who scheduled/created the match
  if (match.createdByUserId && match.createdByUserId === user.id) {
    return true;
  }

  if (match.creatorEmail && user.email && match.creatorEmail.toLowerCase() === user.email.toLowerCase()) {
    return true;
  }

  if (match.createdBy && user.name && match.createdBy.toLowerCase() === user.name.toLowerCase()) {
    return true;
  }

  // 3. Official assigned scorers for this match
  if (
    match.scorers &&
    match.scorers.some(
      (s) =>
        s.toLowerCase() === user.id.toLowerCase() ||
        (user.email && s.toLowerCase() === user.email.toLowerCase()) ||
        (user.name && s.toLowerCase() === user.name.toLowerCase())
    )
  ) {
    return true;
  }

  // 4. Managers/Owners of Team A or Team B
  const teamA = teams.find((t) => t.id === match.teamAId);
  const teamB = teams.find((t) => t.id === match.teamBId);
  if (
    (teamA && teamA.ownerId && teamA.ownerId === user.id) ||
    (teamB && teamB.ownerId && teamB.ownerId === user.id)
  ) {
    return true;
  }

  // Otherwise, viewing only
  return false;
};
