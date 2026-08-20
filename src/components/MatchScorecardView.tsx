import React, { useState } from 'react';
import { Match } from '../types';
import { exportScorecardPDF } from '../lib/exportUtils';
import {
  Award,
  Download,
  Flame,
  Layers,
  Shield,
  Trophy,
  Users,
} from 'lucide-react';

interface MatchScorecardViewProps {
  match: Match;
}

export const MatchScorecardView: React.FC<MatchScorecardViewProps> = ({ match }) => {
  const [activeTab, setActiveTab] = useState<1 | 2>(match.currentInnings || 1);

  const score = activeTab === 1 ? match.teamAScore : match.teamBScore;
  const battingTeamName = activeTab === 1 ? match.teamAName : match.teamBName;
  const bowlingTeamName = activeTab === 1 ? match.teamBName : match.teamAName;

  const totalExtras =
    (score?.extras?.wides || 0) +
    (score?.extras?.noBalls || 0) +
    (score?.extras?.byes || 0) +
    (score?.extras?.legByes || 0);

  // Fallback demo rows if match is freshly started but user is reviewing layout
  const battingList = score?.battingCard && score.battingCard.length > 0 ? score.battingCard : [];
  const bowlingList = score?.bowlingCard && score.bowlingCard.length > 0 ? score.bowlingCard : [];

  return (
    <div className="w-full max-w-2xl mx-auto space-y-3 font-sans select-none text-slate-800 dark:text-slate-100">
      
      {/* Top Header & Export Action */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-black text-[#111c82] dark:text-blue-400 uppercase tracking-wide">
            Azad Cricket Board Official Scorecard
          </div>
          <h2 className="text-lg font-black text-slate-900 dark:text-white">
            {match.teamAName} vs {match.teamBName}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {match.ground} • Total Overs: {match.overs} • {match.matchType}
          </span>
        </div>

        <button
          onClick={() => exportScorecardPDF(match)}
          className="px-4 py-2 bg-[#111c82] hover:bg-[#0c1566] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer active:scale-95"
        >
          <Download className="w-3.5 h-3.5" /> Export PDF
        </button>
      </div>

      {/* Match Result Banner (if completed) */}
      {match.result && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/50 p-3 rounded-2xl flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300 font-extrabold">
            <Trophy className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>{match.result}</span>
          </div>
          {match.playerOfTheMatchName && (
            <span className="text-slate-600 dark:text-slate-300 font-semibold">
              POTM: <strong>{match.playerOfTheMatchName}</strong>
            </span>
          )}
        </div>
      )}

      {/* Innings Tabs Switcher */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => setActiveTab(1)}
          className={`py-2.5 px-4 rounded-xl text-xs font-extrabold transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 1
              ? 'bg-[#111c82] text-white shadow-md'
              : 'bg-white dark:bg-slate-900 text-[#111c82] dark:text-blue-300 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <span>1st Innings: {match.teamAName}</span>
          <span className="font-mono text-[11px] opacity-90">
            ({match.teamAScore?.runs || 0}/{match.teamAScore?.wickets || 0})
          </span>
        </button>

        <button
          onClick={() => setActiveTab(2)}
          className={`py-2.5 px-4 rounded-xl text-xs font-extrabold transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 2
              ? 'bg-[#111c82] text-white shadow-md'
              : 'bg-white dark:bg-slate-900 text-[#111c82] dark:text-blue-300 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <span>2nd Innings: {match.teamBName}</span>
          <span className="font-mono text-[11px] opacity-90">
            ({match.teamBScore?.runs || 0}/{match.teamBScore?.wickets || 0})
          </span>
        </button>
      </div>

      {/* 1. Score Summary Card (Matching screenshot look) */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div className="text-left">
          <span className="text-sm font-extrabold text-[#111c82] dark:text-blue-400 block truncate max-w-[120px]">
            {battingTeamName}
          </span>
          <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            {score?.runs || 0} / {score?.wickets || 0}
          </span>
        </div>

        <div className="text-center px-3 py-1 bg-blue-50 dark:bg-slate-800/80 rounded-xl border border-blue-100 dark:border-slate-700">
          <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 block">
            Run Rate
          </span>
          <span className="text-sm font-black text-[#111c82] dark:text-blue-300 font-mono">
            {score && score.overs > 0 ? (score.runs / (score.overs + (score.ballsInCurrentOver || 0)/6)).toFixed(2) : '0.00'}
          </span>
        </div>

        <div className="text-right">
          <span className="text-sm font-extrabold text-[#111c82] dark:text-blue-400 block">
            Over
          </span>
          <span className="text-2xl font-black text-slate-900 dark:text-white font-mono tracking-tight">
            {score?.overs || 0}.{score?.ballsInCurrentOver || 0}
          </span>
        </div>
      </div>

      {/* 2. Batsman Table Card (Exact columns & layout) */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between pb-1 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1.5 font-black text-xs text-[#111c82] dark:text-blue-400">
            <Users className="w-3.5 h-3.5" />
            <span>Batting — {battingTeamName}</span>
          </div>
          <span className="text-[10px] text-slate-400 font-bold">
            {score?.wickets || 0} Wickets Down
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-slate-900 dark:text-white font-black border-b border-slate-100 dark:border-slate-800 pb-1.5 text-xs">
                <th className="pb-1.5 w-2/5">Batsman</th>
                <th className="pb-1.5 text-center">Runs</th>
                <th className="pb-1.5 text-center">Balls</th>
                <th className="pb-1.5 text-center">4s</th>
                <th className="pb-1.5 text-center">6s</th>
                <th className="pb-1.5 text-right">SR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50 font-bold text-slate-700 dark:text-slate-200">
              {battingList.length > 0 ? (
                battingList.map((b) => (
                  <tr key={b.playerId} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="py-2.5">
                      <div className="text-[#111c82] dark:text-blue-400 font-extrabold flex items-center gap-1">
                        {b.playerName}
                        {b.isStriker && !b.isOut && <span className="text-rose-600 font-black text-sm">*</span>}
                      </div>
                      <div className="text-[10px] font-medium text-slate-400 truncate max-w-[130px]">
                        {b.isOut ? b.dismissalType || 'Out' : b.isBatting ? 'Not Out *' : 'Yet to Bat'}
                      </div>
                    </td>
                    <td className="py-2.5 text-center text-slate-900 dark:text-white font-black text-sm">{b.runs}</td>
                    <td className="py-2.5 text-center text-slate-600 dark:text-slate-400">{b.balls}</td>
                    <td className="py-2.5 text-center text-amber-600 dark:text-amber-400">{b.fours}</td>
                    <td className="py-2.5 text-center text-indigo-600 dark:text-indigo-400">{b.sixes}</td>
                    <td className="py-2.5 text-right font-mono text-slate-800 dark:text-slate-200">
                      {b.strikeRate ? b.strikeRate.toFixed(0) : '0'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-4 text-center text-slate-400 text-xs font-medium">
                    No batting data recorded yet for this innings.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Bowler Table Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between pb-1 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1.5 font-black text-xs text-[#111c82] dark:text-blue-400">
            <Shield className="w-3.5 h-3.5" />
            <span>Bowling — {bowlingTeamName}</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-slate-900 dark:text-white font-black border-b border-slate-100 dark:border-slate-800 pb-1.5 text-xs">
                <th className="pb-1.5 w-2/5">Bowler</th>
                <th className="pb-1.5 text-center">Over</th>
                <th className="pb-1.5 text-center">M</th>
                <th className="pb-1.5 text-center">Wickets</th>
                <th className="pb-1.5 text-center">Runs</th>
                <th className="pb-1.5 text-right">Econ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50 font-bold text-slate-700 dark:text-slate-200">
              {bowlingList.length > 0 ? (
                bowlingList.map((bw) => (
                  <tr key={bw.playerId} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 text-[#111c82] dark:text-blue-400 font-extrabold">
                      {bw.playerName}
                    </td>
                    <td className="py-2.5 text-center font-mono">
                      {bw.overs}.{bw.ballsInOver || 0}
                    </td>
                    <td className="py-2.5 text-center text-slate-600 dark:text-slate-400">{bw.maidens || 0}</td>
                    <td className="py-2.5 text-center text-rose-600 dark:text-rose-400 font-black text-sm">{bw.wickets}</td>
                    <td className="py-2.5 text-center text-slate-900 dark:text-white font-black">{bw.runsConceded}</td>
                    <td className="py-2.5 text-right font-mono text-slate-800 dark:text-slate-200">
                      {bw.economy ? bw.economy.toFixed(1) : '0.0'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-4 text-center text-slate-400 text-xs font-medium">
                    No bowling data recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Innings Extras Summary Strip (Matching screenshot) */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-3.5 shadow-sm border border-slate-100 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 flex flex-wrap items-center justify-between gap-2">
        <span>
          InnigsExtra : {totalExtras} ({score?.extras?.wides || 0} WD, {score?.extras?.noBalls || 0} No, {score?.extras?.byes || 0} B, {score?.extras?.legByes || 0} LB)
        </span>
        <span className="text-[#111c82] dark:text-blue-400 font-black">
          Total: {score?.runs || 0}/{score?.wickets || 0} ({score?.overs || 0}.{score?.ballsInCurrentOver || 0} Ov)
        </span>
      </div>

      {/* 5. Fall of Wickets */}
      {score?.fallOfWickets && score.fallOfWickets.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-800 space-y-2 text-xs">
          <span className="font-extrabold text-[#111c82] dark:text-blue-400 block">
            Fall of Wickets
          </span>
          <div className="flex flex-wrap gap-2">
            {score.fallOfWickets.map((fow, idx) => (
              <span
                key={idx}
                className="bg-blue-50 dark:bg-slate-800 border border-blue-100 dark:border-slate-700 px-3 py-1 rounded-xl text-slate-800 dark:text-slate-200 font-bold"
              >
                <strong className="text-rose-600 dark:text-rose-400">{fow.score}/{fow.wicketNumber}</strong> ({fow.playerName}, {fow.over} ov)
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
