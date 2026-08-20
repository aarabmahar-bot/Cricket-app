import { Match, PointsTableEntry, Team } from '../types';

export function calculatePointsTable(tournamentId: string, matches: Match[], teams: Team[]): PointsTableEntry[] {
  const tournamentMatches = matches.filter(
    (m) => m.tournamentId === tournamentId && m.status === 'completed'
  );

  const tableMap: Record<string, PointsTableEntry> = {};

  teams.forEach((t) => {
    tableMap[t.id] = {
      teamId: t.id,
      teamName: t.name,
      teamLogo: t.logoUrl,
      played: 0,
      won: 0,
      lost: 0,
      tied: 0,
      noResult: 0,
      points: 0,
      runsScored: 0,
      oversFaced: 0,
      runsConceded: 0,
      oversBowled: 0,
      netRunRate: 0,
    };
  });

  tournamentMatches.forEach((m) => {
    if (!m.teamAScore || !m.teamBScore) return;

    const entryA = tableMap[m.teamAId];
    const entryB = tableMap[m.teamBId];

    if (!entryA || !entryB) return;

    entryA.played += 1;
    entryB.played += 1;

    entryA.runsScored += m.teamAScore.runs;
    entryA.oversFaced += m.teamAScore.overs;
    entryA.runsConceded += m.teamBScore.runs;
    entryA.oversBowled += m.teamBScore.overs;

    entryB.runsScored += m.teamBScore.runs;
    entryB.oversFaced += m.teamBScore.overs;
    entryB.runsConceded += m.teamAScore.runs;
    entryB.oversBowled += m.teamAScore.overs;

    if (m.winnerTeamId === m.teamAId) {
      entryA.won += 1;
      entryA.points += 2;
      entryB.lost += 1;
    } else if (m.winnerTeamId === m.teamBId) {
      entryB.won += 1;
      entryB.points += 2;
      entryA.lost += 1;
    } else {
      entryA.tied += 1;
      entryA.points += 1;
      entryB.tied += 1;
      entryB.points += 1;
    }
  });

  return Object.values(tableMap).map((entry) => {
    const forRR = entry.oversFaced > 0 ? entry.runsScored / entry.oversFaced : 0;
    const againstRR = entry.oversBowled > 0 ? entry.runsConceded / entry.oversBowled : 0;
    const nrr = Number((forRR - againstRR).toFixed(3));

    return {
      ...entry,
      netRunRate: isNaN(nrr) ? 0 : nrr,
    };
  }).sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.won !== a.won) return b.won - a.won;
    return b.netRunRate - a.netRunRate;
  });
}
