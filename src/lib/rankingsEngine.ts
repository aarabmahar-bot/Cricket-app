import { Player, Team } from '../types';

export function calculatePlayerRankings(players: Player[]): Player[] {
  const updatedPlayers = players.map((player) => {
    // Batsman score formula
    let battingPoints = 0;
    if (player.matches > 0) {
      const avg = player.average || (player.innings > 0 ? player.runs / player.innings : player.runs);
      const sr = player.strikeRate || 100;
      battingPoints = Math.round(player.runs * 0.5 + avg * 8 + sr * 1.5 + player.hundreds * 50 + player.fifties * 20);
    }

    // Bowler score formula
    let bowlingPoints = 0;
    if (player.matches > 0) {
      const wkts = player.wickets || 0;
      const econ = player.economy > 0 ? player.economy : 8;
      const econFactor = Math.max(0, (10 - econ) * 20);
      bowlingPoints = Math.round(wkts * 45 + econFactor + player.maidens * 15);
    }

    // All rounder rating
    const allRounderPoints = Math.round(battingPoints * 0.5 + bowlingPoints * 0.5);

    return {
      ...player,
      battingRankPoints: battingPoints,
      bowlingRankPoints: bowlingPoints,
      allRounderRankPoints: allRounderPoints,
    };
  });

  // Sort and assign ranks
  const sortedBatters = [...updatedPlayers].sort((a, b) => (b.battingRankPoints || 0) - (a.battingRankPoints || 0));
  const sortedBowlers = [...updatedPlayers].sort((a, b) => (b.bowlingRankPoints || 0) - (a.bowlingRankPoints || 0));
  const sortedAllRounders = [...updatedPlayers].sort((a, b) => (b.allRounderRankPoints || 0) - (a.allRounderRankPoints || 0));

  return updatedPlayers.map((p) => {
    const batRank = sortedBatters.findIndex((b) => b.id === p.id) + 1;
    const bowlRank = sortedBowlers.findIndex((b) => b.id === p.id) + 1;
    const arRank = sortedAllRounders.findIndex((b) => b.id === p.id) + 1;

    return {
      ...p,
      battingRank: batRank,
      bowlingRank: bowlRank,
      allRounderRank: arRank,
    };
  });
}

export function sortTeamsByNRR(teams: Team[]): Team[] {
  return [...teams].sort((a, b) => {
    if (b.wins !== a.wins) return b.wins - a.wins;
    return b.netRunRate - a.netRunRate;
  });
}
