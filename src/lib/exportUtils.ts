import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import { Match, PointsTableEntry, Player, Team } from '../types';

export function exportScorecardPDF(match: Match) {
  const doc = new jsPDF();

  doc.setFontSize(20);
  doc.setTextColor(5, 150, 105); // ACB Green
  doc.text('AZAD CRICKET BOARD (ACB)', 14, 20);

  doc.setFontSize(14);
  doc.setTextColor(30, 41, 59);
  doc.text(`Official Match Scorecard: ${match.teamAName} vs ${match.teamBName}`, 14, 30);

  doc.setFontSize(10);
  doc.text(`Ground: ${match.ground} | Date: ${match.date} | Overs: ${match.overs}`, 14, 38);
  doc.text(`Result: ${match.result || 'Pending Result'}`, 14, 44);

  let y = 55;

  if (match.teamAScore) {
    doc.setFontSize(12);
    doc.setTextColor(5, 150, 105);
    doc.text(`${match.teamAScore.teamName} Innings: ${match.teamAScore.runs}/${match.teamAScore.wickets} (${match.teamAScore.overs} overs)`, 14, y);
    y += 8;

    doc.setFontSize(9);
    doc.setTextColor(50);
    doc.text('Batting:', 14, y);
    y += 6;

    match.teamAScore.battingCard.forEach((b) => {
      const statusStr = b.isOut ? (b.dismissalType || 'out') : 'not out';
      doc.text(`${b.playerName.padEnd(20)} ${b.runs} (${b.balls}b, ${b.fours}x4, ${b.sixes}x6) SR: ${b.strikeRate.toFixed(1)} - ${statusStr}`, 14, y);
      y += 6;
    });

    y += 4;
    doc.text('Bowling:', 14, y);
    y += 6;

    match.teamAScore.bowlingCard.forEach((bw) => {
      doc.text(`${bw.playerName.padEnd(20)} ${bw.overs} ov, ${bw.maidens}m, ${bw.runsConceded}r, ${bw.wickets}w | Econ: ${bw.economy.toFixed(1)}`, 14, y);
      y += 6;
    });
    y += 10;
  }

  if (match.teamBScore) {
    if (y > 230) {
      doc.addPage();
      y = 20;
    }
    doc.setFontSize(12);
    doc.setTextColor(5, 150, 105);
    doc.text(`${match.teamBScore.teamName} Innings: ${match.teamBScore.runs}/${match.teamBScore.wickets} (${match.teamBScore.overs} overs)`, 14, y);
    y += 8;

    doc.setFontSize(9);
    doc.setTextColor(50);
    doc.text('Batting:', 14, y);
    y += 6;

    match.teamBScore.battingCard.forEach((b) => {
      const statusStr = b.isOut ? (b.dismissalType || 'out') : 'not out';
      doc.text(`${b.playerName.padEnd(20)} ${b.runs} (${b.balls}b, ${b.fours}x4, ${b.sixes}x6) SR: ${b.strikeRate.toFixed(1)} - ${statusStr}`, 14, y);
      y += 6;
    });

    y += 4;
    doc.text('Bowling:', 14, y);
    y += 6;

    match.teamBScore.bowlingCard.forEach((bw) => {
      doc.text(`${bw.playerName.padEnd(20)} ${bw.overs} ov, ${bw.maidens}m, ${bw.runsConceded}r, ${bw.wickets}w | Econ: ${bw.economy.toFixed(1)}`, 14, y);
      y += 6;
    });
  }

  doc.save(`ACB_Scorecard_${match.teamAName}_vs_${match.teamBName}.pdf`);
}

export function exportPointsTableExcel(tournamentName: string, entries: PointsTableEntry[]) {
  const data = entries.map((e, index) => ({
    Position: index + 1,
    Team: e.teamName,
    Played: e.played,
    Won: e.won,
    Lost: e.lost,
    Tied: e.tied,
    Points: e.points,
    'Runs Scored': e.runsScored,
    'Overs Faced': e.oversFaced,
    'Runs Conceded': e.runsConceded,
    'Overs Bowled': e.oversBowled,
    'Net Run Rate': e.netRunRate,
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Points Table');
  XLSX.writeFile(workbook, `ACB_Points_Table_${tournamentName.replace(/\s+/g, '_')}.xlsx`);
}

export function exportPlayerStatsExcel(players: Player[]) {
  const data = players.map((p) => ({
    Name: p.name,
    Team: p.teamName || 'Unassigned',
    Role: p.role,
    Matches: p.matches,
    Innings: p.innings,
    Runs: p.runs,
    Average: p.average,
    'Strike Rate': p.strikeRate,
    'Highest Score': p.highestScore,
    '100s': p.hundreds,
    '50s': p.fifties,
    Wickets: p.wickets,
    Economy: p.economy,
    Catches: p.catches,
    Status: p.status,
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Player Stats');
  XLSX.writeFile(workbook, `ACB_Player_Statistics.xlsx`);
}

export const exportMatchPDFReport = exportScorecardPDF;
