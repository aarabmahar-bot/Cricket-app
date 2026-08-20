import React, { useState } from 'react';
import { useACB } from '../context/ACBContext';
import { useAuth } from '../context/AuthContext';
import { canUserScoreMatch } from '../lib/permissions';
import { Match, BallEvent } from '../types';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Flame,
  Home,
  Lock,
  RotateCcw,
  Shield,
  Trophy,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { MatchScorecardView } from './MatchScorecardView';

interface LiveScoringConsoleProps {
  match: Match;
  onClose?: () => void;
}

export const LiveScoringConsole: React.FC<LiveScoringConsoleProps> = ({ match: initialMatch, onClose }) => {
  const {
    matches,
    teams,
    players,
    recordBall,
    undoBall,
    updateLiveScoreDirectly,
    submitMatchResult,
    showToast,
  } = useACB();
  const { currentUser } = useAuth();

  // Find freshest match state
  const match = matches.find((m) => m.id === initialMatch.id) || initialMatch;

  // Verify permission
  const isAuthorizedToScore = canUserScoreMatch(match, currentUser, teams);

  // Active Innings (1 = Team A, 2 = Team B)
  const currentInnings = match.currentInnings || 1;
  const battingTeamId = currentInnings === 1 ? match.teamAId : match.teamBId;
  const battingTeamName = currentInnings === 1 ? match.teamAName : match.teamBName;
  const bowlingTeamId = currentInnings === 1 ? match.teamBId : match.teamAId;
  const bowlingTeamName = currentInnings === 1 ? match.teamBName : match.teamAName;

  const currentInningScore = currentInnings === 1 ? match.teamAScore : match.teamBScore;
  const targetScore = currentInnings === 2 && match.teamAScore ? match.teamAScore.runs + 1 : null;

  // Players lists for batting and bowling squads
  const battingSquad = players.filter((p) => p.teamId === battingTeamId && p.status === 'approved');
  const bowlingSquad = players.filter((p) => p.teamId === bowlingTeamId && p.status === 'approved');

  const defaultBattingPlayers = battingSquad.length > 0 ? battingSquad : [
    { id: 'ply_bat_1', name: `Stoek`, teamId: battingTeamId },
    { id: 'ply_bat_2', name: `Rohit`, teamId: battingTeamId },
    { id: 'ply_bat_3', name: `${battingTeamName} Batter 3`, teamId: battingTeamId },
    { id: 'ply_bat_4', name: `${battingTeamName} Batter 4`, teamId: battingTeamId },
  ];

  const defaultBowlingPlayers = bowlingSquad.length > 0 ? bowlingSquad : [
    { id: 'ply_bowl_1', name: `James`, teamId: bowlingTeamId },
    { id: 'ply_bowl_2', name: `${bowlingTeamName} Bowler 2`, teamId: bowlingTeamId },
    { id: 'ply_bowl_3', name: `${bowlingTeamName} Bowler 3`, teamId: bowlingTeamId },
  ];

  // Dynamic guest players added during match
  const [customPlayersList, setCustomPlayersList] = useState<{ id: string; name: string; teamId: string }[]>([]);

  const allAvailableBatters = [...defaultBattingPlayers, ...customPlayersList.filter((p) => p.teamId === battingTeamId)];
  const allAvailableBowlers = [...defaultBowlingPlayers, ...customPlayersList.filter((p) => p.teamId === bowlingTeamId)];

  // Active On-Field Batsmen (Striker & Non-Striker) & Bowler
  const existingStriker = currentInningScore?.battingCard.find((b) => b.isStriker && !b.isOut);
  const existingNonStriker = currentInningScore?.battingCard.find((b) => b.isBatting && !b.isStriker && !b.isOut);
  const existingBowler = currentInningScore?.bowlingCard.find((b) => b.isCurrentBowler);

  const [strikerId, setStrikerId] = useState<string>(
    existingStriker?.playerId || defaultBattingPlayers[1]?.id || 'ply_bat_2'
  );
  const [nonStrikerId, setNonStrikerId] = useState<string>(
    existingNonStriker?.playerId || defaultBattingPlayers[0]?.id || 'ply_bat_1'
  );
  const [bowlerId, setBowlerId] = useState<string>(
    existingBowler?.playerId || defaultBowlingPlayers[0]?.id || 'ply_bowl_1'
  );

  // Extras & Wicket Checkboxes (matching screenshot)
  const [isWideChecked, setIsWideChecked] = useState(false);
  const [isNoBallChecked, setIsNoBallChecked] = useState(false);
  const [isByesChecked, setIsByesChecked] = useState(false);
  const [isLegByesChecked, setIsLegByesChecked] = useState(false);
  const [isWicketChecked, setIsWicketChecked] = useState(false);

  // Modals
  const [showScorecardModal, setShowScorecardModal] = useState(false);
  const [showWicketModal, setShowWicketModal] = useState(false);
  const [pendingRunOnWicket, setPendingRunOnWicket] = useState(0);
  const [wicketDismissedPlayerId, setWicketDismissedPlayerId] = useState<string>(strikerId);
  const [wicketType, setWicketType] = useState<string>('bowled');
  const [fielderName, setFielderName] = useState<string>('');
  const [selectedNextBatsmanId, setSelectedNextBatsmanId] = useState<string>('');
  const [customNextBatsmanName, setCustomNextBatsmanName] = useState<string>('');

  // Bowler Selection Modal
  const [showBowlerModal, setShowBowlerModal] = useState(false);
  const [selectedNextBowlerId, setSelectedNextBowlerId] = useState<string>('');
  const [customNextBowlerName, setCustomNextBowlerName] = useState<string>('');

  // End Innings / Match Completion Modal
  const [showEndInningsModal, setShowEndInningsModal] = useState(false);
  const [winnerTeamId, setWinnerTeamId] = useState<string>(
    match.winnerTeamId || (
      (match.teamAScore?.runs || 0) > (match.teamBScore?.runs || 0)
        ? match.teamAId
        : (match.teamBScore?.runs || 0) > (match.teamAScore?.runs || 0)
        ? match.teamBId
        : 'tie'
    )
  );
  const [customResultText, setCustomResultText] = useState<string>(
    match.result || `${battingTeamName} vs ${bowlingTeamName}`
  );
  const [playerOfTheMatch, setPlayerOfTheMatch] = useState<string>(match.playerOfTheMatchName || '');

  // Helper names lookup
  const getPlayerName = (id: string, isBatting: boolean) => {
    const list = isBatting ? allAvailableBatters : allAvailableBowlers;
    const found = list.find((p) => p.id === id);
    if (found) return found.name;
    const pFound = players.find((p) => p.id === id);
    return pFound ? pFound.name : `Player`;
  };

  const strikerName = getPlayerName(strikerId, true);
  const nonStrikerName = getPlayerName(nonStrikerId, true);
  const bowlerName = getPlayerName(bowlerId, false);

  // Live Stats for Active Striker, Non-Striker, Bowler
  const strikerStats = currentInningScore?.battingCard.find((b) => b.playerId === strikerId) || {
    runs: 0,
    balls: 0,
    fours: 0,
    sixes: 0,
    strikeRate: 0,
  };

  const nonStrikerStats = currentInningScore?.battingCard.find((b) => b.playerId === nonStrikerId) || {
    runs: 0,
    balls: 0,
    fours: 0,
    sixes: 0,
    strikeRate: 0,
  };

  const bowlerStats = currentInningScore?.bowlingCard.find((b) => b.playerId === bowlerId) || {
    overs: 0,
    ballsInOver: 0,
    maidens: 0,
    runsConceded: 0,
    wickets: 0,
    economy: 0,
  };

  // Swap Strike
  const handleSwapStrike = () => {
    const temp = strikerId;
    setStrikerId(nonStrikerId);
    setNonStrikerId(temp);
    showToast('Strike Swapped', `${getPlayerName(nonStrikerId, true)} is now on strike.`, 'info');
  };

  // Handle Score Button Tap (0, 1, 2, 3, 4, 5, 6)
  const handleScoreButtonPress = (runs: number) => {
    // If Wicket is checked, open Wicket modal
    if (isWicketChecked) {
      setPendingRunOnWicket(runs);
      setWicketDismissedPlayerId(strikerId);
      setWicketType('bowled');
      setFielderName('');
      setSelectedNextBatsmanId('');
      setCustomNextBatsmanName('');
      setShowWicketModal(true);
      return;
    }

    // Determine Extra Type
    let extraType: 'none' | 'wide' | 'no_ball' | 'bye' | 'leg_bye' = 'none';
    let extraRuns = 0;

    if (isWideChecked) {
      extraType = 'wide';
      extraRuns = runs; // e.g. 0 runs off bat + 1 wide = 1 total; 4 runs + 1 wide = 5 runs
    } else if (isNoBallChecked) {
      extraType = 'no_ball';
      extraRuns = 0; // runs will be scored off bat + 1 penalty
    } else if (isByesChecked) {
      extraType = 'bye';
    } else if (isLegByesChecked) {
      extraType = 'leg_bye';
    }

    executeRecordBall(runs, extraType, extraRuns, false);

    // Reset Checkboxes
    setIsWideChecked(false);
    setIsNoBallChecked(false);
    setIsByesChecked(false);
    setIsLegByesChecked(false);
    setIsWicketChecked(false);
  };

  // Core ball execution
  const executeRecordBall = (
    runs: number,
    extraType: 'none' | 'wide' | 'no_ball' | 'bye' | 'leg_bye',
    extraRuns: number,
    isWicket: boolean,
    dismissalInfo?: {
      wicketType: string;
      dismissedPlayerId: string;
      dismissedPlayerName: string;
      fielderName?: string;
      newBatsmanId?: string;
    }
  ) => {
    const isLegalBall = extraType !== 'wide' && extraType !== 'no_ball';
    const ballsInOver = currentInningScore?.ballsInCurrentOver || 0;
    const overNumber = currentInningScore?.overs || 0;

    let commentary = `${bowlerName} to ${strikerName}, `;
    if (isWicket) {
      commentary += `OUT! ${dismissalInfo?.wicketType?.toUpperCase()}! ${dismissalInfo?.dismissedPlayerName} out.`;
    } else if (extraType === 'wide') {
      commentary += `Wide ball called.`;
    } else if (extraType === 'no_ball') {
      commentary += `No ball!`;
    } else if (runs === 6) {
      commentary += `SIX! Smashed over the boundary! 🚀`;
    } else if (runs === 4) {
      commentary += `FOUR! Boundary scored! 🏏`;
    } else if (runs === 0) {
      commentary += `dot ball.`;
    } else {
      commentary += `${runs} run${runs > 1 ? 's' : ''}.`;
    }

    const ballPayload: Omit<BallEvent, 'id' | 'timestamp'> = {
      matchId: match.id,
      innings: currentInnings,
      overNumber: overNumber,
      ballNumber: isLegalBall ? ballsInOver + 1 : ballsInOver,
      strikerId,
      strikerName,
      nonStrikerId,
      nonStrikerName,
      bowlerId,
      bowlerName,
      runs: extraType === 'wide' ? 0 : runs,
      extraType,
      extraRuns,
      isWicket,
      wicketType: (isWicket ? (dismissalInfo?.wicketType as any) : 'none') || 'none',
      outPlayerId: isWicket ? dismissalInfo?.dismissedPlayerId : undefined,
      outPlayerName: isWicket ? dismissalInfo?.dismissedPlayerName : undefined,
      fielderName: isWicket ? dismissalInfo?.fielderName : undefined,
      commentary,
    };

    recordBall(match.id, ballPayload);

    // Strike rotation on odd runs
    if (isLegalBall && (runs === 1 || runs === 3 || runs === 5)) {
      setStrikerId(nonStrikerId);
      setNonStrikerId(strikerId);
    }

    // Over finished prompt
    if (isLegalBall && ballsInOver === 5) {
      setStrikerId(nonStrikerId);
      setNonStrikerId(strikerId);
      // Open Next Bowler dialog
      setSelectedNextBowlerId('');
      setCustomNextBowlerName('');
      setShowBowlerModal(true);
    }

    // New batsman entrance
    if (isWicket && dismissalInfo?.newBatsmanId) {
      if (dismissalInfo.dismissedPlayerId === strikerId) {
        setStrikerId(dismissalInfo.newBatsmanId);
      } else {
        setNonStrikerId(dismissalInfo.newBatsmanId);
      }
    }
  };

  // Confirm Wicket Submission
  const handleConfirmWicket = () => {
    let resolvedNewBatsmanId = selectedNextBatsmanId;

    if (customNextBatsmanName.trim()) {
      const newId = `ply_custom_bat_${Date.now()}`;
      const newEntry = {
        id: newId,
        name: customNextBatsmanName.trim(),
        teamId: battingTeamId,
      };
      setCustomPlayersList((prev) => [...prev, newEntry]);
      resolvedNewBatsmanId = newId;
    }

    const dismissedName = getPlayerName(wicketDismissedPlayerId, true);

    executeRecordBall(pendingRunOnWicket, 'none', 0, true, {
      wicketType,
      dismissedPlayerId: wicketDismissedPlayerId,
      dismissedPlayerName: dismissedName,
      fielderName,
      newBatsmanId: resolvedNewBatsmanId || undefined,
    });

    setShowWicketModal(false);
    setIsWicketChecked(false);
    setPendingRunOnWicket(0);
    setCustomNextBatsmanName('');
    setSelectedNextBatsmanId('');
    showToast('Wicket Recorded', `${dismissedName} OUT. New batsman on crease.`, 'warning');
  };

  // Confirm Bowler Change
  const handleConfirmBowler = () => {
    let resolvedBowlerId = selectedNextBowlerId;

    if (customNextBowlerName.trim()) {
      const newId = `ply_custom_bowl_${Date.now()}`;
      const newEntry = {
        id: newId,
        name: customNextBowlerName.trim(),
        teamId: bowlingTeamId,
      };
      setCustomPlayersList((prev) => [...prev, newEntry]);
      resolvedBowlerId = newId;
    }

    if (resolvedBowlerId) {
      setBowlerId(resolvedBowlerId);
      setShowBowlerModal(false);
      setCustomNextBowlerName('');
      setSelectedNextBowlerId('');
      showToast('Bowler Selected', `Now Bowling: ${getPlayerName(resolvedBowlerId, false)}`, 'info');
    }
  };

  // Retire Batsman
  const handleRetireBatsman = () => {
    setPendingRunOnWicket(0);
    setWicketDismissedPlayerId(strikerId);
    setWicketType('retired_hurt');
    setFielderName('');
    setSelectedNextBatsmanId('');
    setCustomNextBatsmanName('');
    setShowWicketModal(true);
  };

  // End Innings action
  const handleEndInnings = () => {
    if (currentInnings === 1) {
      updateLiveScoreDirectly(match.id, { currentInnings: 2 });
      showToast('2nd Innings Started', `Now batting: ${match.teamBName}`, 'success');
    } else {
      setShowEndInningsModal(true);
    }
  };

  // Submit Result to ACB
  const handleSubmitResult = () => {
    const finalRunsA = match.teamAScore?.runs || 0;
    const finalWktsA = match.teamAScore?.wickets || 0;
    const finalOversA = match.teamAScore?.overs || 0;

    const finalRunsB = match.teamBScore?.runs || 0;
    const finalWktsB = match.teamBScore?.wickets || 0;
    const finalOversB = match.teamBScore?.overs || 0;

    submitMatchResult(match.id, {
      winnerTeamId: winnerTeamId === 'tie' ? undefined : winnerTeamId,
      resultText: customResultText,
      playerOfTheMatchName: playerOfTheMatch,
      teamAScore: { runs: finalRunsA, wickets: finalWktsA, overs: finalOversA },
      teamBScore: { runs: finalRunsB, wickets: finalWktsB, overs: finalOversB },
    });

    setShowEndInningsModal(false);
    showToast('Match Completed', 'Result submitted to Azad Cricket Board system!', 'success');
    if (onClose) onClose();
  };

  const totalExtrasCount =
    (currentInningScore?.extras?.wides || 0) +
    (currentInningScore?.extras?.noBalls || 0) +
    (currentInningScore?.extras?.byes || 0) +
    (currentInningScore?.extras?.legByes || 0);

  return (
    <div className="fixed inset-0 z-50 bg-[#f4f6fb] dark:bg-slate-950 overflow-y-auto min-h-screen flex flex-col font-sans select-none">
      {/* Container limited to mobile width centered, identical to the screenshot */}
      <div className="w-full max-w-md mx-auto p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-3">
        
        {/* Top Bar (Back Arrow, Total Overs, Home Button) */}
        <div className="flex items-center justify-between py-1 px-1">
          <button
            onClick={onClose}
            className="p-2 text-[#111c82] dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-900 rounded-xl transition-all"
            title="Go Back"
          >
            <ArrowLeft className="w-6 h-6 stroke-[2.5]" />
          </button>

          <h1 className="text-lg font-extrabold text-[#111c82] dark:text-blue-300 tracking-tight">
            Total Overs : {match.overs}
          </h1>

          <button
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-[#111c82] hover:bg-[#0c1566] text-white flex items-center justify-center shadow-md active:scale-95 transition-all"
            title="Home"
          >
            <Home className="w-5 h-5 fill-current" />
          </button>
        </div>

        {/* View-only Notice if not authorized */}
        {!isAuthorizedToScore && (
          <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/50 p-3 rounded-2xl flex items-center gap-2.5 text-xs text-amber-800 dark:text-amber-300">
            <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              <strong>View-Only Scorecard:</strong> Scoring is exclusively authorized for the match scheduler ({match.createdBy || match.creatorEmail || 'Organizer'}) & Azad Cricket Board Admins.
            </span>
          </div>
        )}

        {/* 1. Score Summary Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="text-left">
            <span className="text-sm font-extrabold text-[#111c82] dark:text-blue-400 block truncate max-w-[100px]">
              {battingTeamName}
            </span>
            <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {currentInningScore?.runs || 0} / {currentInningScore?.wickets || 0}
            </span>
          </div>

          <button
            onClick={() => setShowScorecardModal(true)}
            className="bg-[#111c82] hover:bg-[#0c1566] active:scale-95 text-white font-bold px-6 py-2 rounded-xl text-sm shadow-md transition-all cursor-pointer"
          >
            Scorecard
          </button>

          <div className="text-right">
            <span className="text-sm font-extrabold text-[#111c82] dark:text-blue-400 block">
              Over
            </span>
            <span className="text-2xl font-black text-slate-900 dark:text-white font-mono tracking-tight">
              {currentInningScore?.overs || 0}.{currentInningScore?.ballsInCurrentOver || 0}
            </span>
          </div>
        </div>

        {/* 2. Batsman & Bowler Table Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-800 space-y-3 text-xs">
          {/* Batsmen Section */}
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-slate-900 dark:text-white font-black text-xs border-b border-slate-100 dark:border-slate-800/80 pb-1.5">
                  <th className="pb-1.5 w-1/3">Batsman</th>
                  <th className="pb-1.5 text-center">Runs</th>
                  <th className="pb-1.5 text-center">Balls</th>
                  <th className="pb-1.5 text-center">4s</th>
                  <th className="pb-1.5 text-center">6s</th>
                  <th className="pb-1.5 text-right">SR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/40 text-slate-700 dark:text-slate-200 font-bold">
                {/* Non-Striker Row */}
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer" onClick={handleSwapStrike}>
                  <td className="py-2 text-[#111c82] dark:text-blue-400 font-extrabold">
                    {nonStrikerName}
                  </td>
                  <td className="py-2 text-center text-slate-900 dark:text-white font-black">{nonStrikerStats.runs}</td>
                  <td className="py-2 text-center">{nonStrikerStats.balls}</td>
                  <td className="py-2 text-center">{nonStrikerStats.fours}</td>
                  <td className="py-2 text-center">{nonStrikerStats.sixes}</td>
                  <td className="py-2 text-right font-mono">{nonStrikerStats.strikeRate.toFixed(0)}</td>
                </tr>

                {/* Striker Row (Indicated with *) */}
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer" onClick={handleSwapStrike}>
                  <td className="py-2 text-[#111c82] dark:text-blue-400 font-extrabold flex items-center gap-1">
                    {strikerName} <span className="text-rose-600 font-black text-sm">*</span>
                  </td>
                  <td className="py-2 text-center text-slate-900 dark:text-white font-black">{strikerStats.runs}</td>
                  <td className="py-2 text-center">{strikerStats.balls}</td>
                  <td className="py-2 text-center">{strikerStats.fours}</td>
                  <td className="py-2 text-center">{strikerStats.sixes}</td>
                  <td className="py-2 text-right font-mono">{strikerStats.strikeRate.toFixed(0)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-2">
            {/* Bowler Section */}
            <table className="w-full text-left">
              <thead>
                <tr className="text-slate-900 dark:text-white font-black text-xs border-b border-slate-100 dark:border-slate-800/80 pb-1.5">
                  <th className="pb-1.5 w-1/3">Bowler</th>
                  <th className="pb-1.5 text-center">Over</th>
                  <th className="pb-1.5 text-center">Wickets</th>
                  <th className="pb-1.5 text-right">Runs</th>
                </tr>
              </thead>
              <tbody className="text-slate-700 dark:text-slate-200 font-bold">
                <tr
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer"
                  onClick={() => {
                    setSelectedNextBowlerId('');
                    setCustomNextBowlerName('');
                    setShowBowlerModal(true);
                  }}
                >
                  <td className="py-2 text-[#111c82] dark:text-blue-400 font-extrabold">
                    {bowlerName}
                  </td>
                  <td className="py-2 text-center font-mono">
                    {bowlerStats.overs}.{bowlerStats.ballsInOver}
                  </td>
                  <td className="py-2 text-center text-slate-900 dark:text-white font-black">
                    {bowlerStats.wickets}
                  </td>
                  <td className="py-2 text-right text-slate-900 dark:text-white font-black">
                    {bowlerStats.runsConceded}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* 3. Actions & Extras Checkboxes Card */}
        {isAuthorizedToScore ? (
          <>
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-800 grid grid-cols-12 gap-3 items-center">
              {/* Left Buttons: Swap, Retire, End innings */}
              <div className="col-span-5 flex flex-col gap-2">
                <button
                  onClick={handleSwapStrike}
                  className="w-full py-2 bg-[#111c82] hover:bg-[#0c1566] active:scale-95 text-white font-bold rounded-xl text-xs shadow-sm transition-all text-center"
                >
                  Swap
                </button>
                <button
                  onClick={handleRetireBatsman}
                  className="w-full py-2 bg-[#111c82] hover:bg-[#0c1566] active:scale-95 text-white font-bold rounded-xl text-xs shadow-sm transition-all text-center"
                >
                  Retire
                </button>
                <button
                  onClick={handleEndInnings}
                  className="w-full py-2 bg-[#111c82] hover:bg-[#0c1566] active:scale-95 text-white font-bold rounded-xl text-xs shadow-sm transition-all text-center truncate px-1"
                >
                  {currentInnings === 1 ? 'End innings' : 'Finish Match'}
                </button>
              </div>

              {/* Right Checkboxes & Undo Button */}
              <div className="col-span-7 grid grid-cols-2 gap-x-2 gap-y-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                {/* Wide */}
                <label className="flex items-center gap-1.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isWideChecked}
                    onChange={(e) => {
                      setIsWideChecked(e.target.checked);
                      if (e.target.checked) {
                        setIsNoBallChecked(false);
                        setIsByesChecked(false);
                        setIsLegByesChecked(false);
                      }
                    }}
                    className="w-4 h-4 rounded text-[#111c82] focus:ring-0 cursor-pointer"
                  />
                  <span>Wide</span>
                </label>

                {/* NoBall */}
                <label className="flex items-center gap-1.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isNoBallChecked}
                    onChange={(e) => {
                      setIsNoBallChecked(e.target.checked);
                      if (e.target.checked) {
                        setIsWideChecked(false);
                        setIsByesChecked(false);
                        setIsLegByesChecked(false);
                      }
                    }}
                    className="w-4 h-4 rounded text-[#111c82] focus:ring-0 cursor-pointer"
                  />
                  <span>NoBall</span>
                </label>

                {/* Byes */}
                <label className="flex items-center gap-1.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isByesChecked}
                    onChange={(e) => {
                      setIsByesChecked(e.target.checked);
                      if (e.target.checked) {
                        setIsWideChecked(false);
                        setIsNoBallChecked(false);
                        setIsLegByesChecked(false);
                      }
                    }}
                    className="w-4 h-4 rounded text-[#111c82] focus:ring-0 cursor-pointer"
                  />
                  <span>Byes</span>
                </label>

                {/* LegByes */}
                <label className="flex items-center gap-1.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isLegByesChecked}
                    onChange={(e) => {
                      setIsLegByesChecked(e.target.checked);
                      if (e.target.checked) {
                        setIsWideChecked(false);
                        setIsNoBallChecked(false);
                        setIsByesChecked(false);
                      }
                    }}
                    className="w-4 h-4 rounded text-[#111c82] focus:ring-0 cursor-pointer"
                  />
                  <span>LegByes</span>
                </label>

                {/* Wicket */}
                <label className="flex items-center gap-1.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isWicketChecked}
                    onChange={(e) => setIsWicketChecked(e.target.checked)}
                    className="w-4 h-4 rounded text-rose-600 focus:ring-0 cursor-pointer"
                  />
                  <span className={isWicketChecked ? 'text-rose-600 font-extrabold' : ''}>Wicket</span>
                </label>

                {/* Undo */}
                <button
                  onClick={() => undoBall(match.id)}
                  className="py-1.5 px-3 bg-[#111c82] hover:bg-[#0c1566] active:scale-95 text-white font-bold rounded-xl text-xs shadow-sm transition-all text-center"
                >
                  Undo
                </button>
              </div>
            </div>

            {/* 4. Select Score to Update Keypad Card */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-800 text-center space-y-3">
              <h3 className="text-sm font-extrabold text-[#111c82] dark:text-blue-400">
                Select score to update
              </h3>

              {/* Row 1: 0, 1, 2, 3 */}
              <div className="grid grid-cols-4 gap-2 sm:gap-3">
                {[0, 1, 2, 3].map((num) => (
                  <button
                    key={num}
                    onClick={() => handleScoreButtonPress(num)}
                    className="py-2.5 rounded-full border-2 border-[#111c82] dark:border-blue-400 text-[#111c82] dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-slate-800 active:scale-90 font-black text-lg shadow-sm transition-all flex items-center justify-center cursor-pointer"
                  >
                    {num}
                  </button>
                ))}
              </div>

              {/* Row 2: 4, 5, 6 */}
              <div className="grid grid-cols-3 gap-3 px-4 sm:px-6">
                {[4, 5, 6].map((num) => (
                  <button
                    key={num}
                    onClick={() => handleScoreButtonPress(num)}
                    className="py-2.5 rounded-full border-2 border-[#111c82] dark:border-blue-400 text-[#111c82] dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-slate-800 active:scale-90 font-black text-lg shadow-sm transition-all flex items-center justify-center cursor-pointer"
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 text-center space-y-3">
            <Lock className="w-8 h-8 text-[#111c82] dark:text-blue-400 mx-auto" />
            <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-200">
              Live Scoring Permission Restricted
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              This match can only be scored by the user who scheduled it ({match.createdBy || match.creatorEmail || 'Scheduler'}) after Admin approval, or by Azad Cricket Board Super Admins.
            </p>
            <button
              onClick={() => setShowScorecardModal(true)}
              className="px-5 py-2.5 bg-[#111c82] hover:bg-[#0c1566] text-white font-bold rounded-xl text-xs shadow transition-all"
            >
              View Full Match Scorecard
            </button>
          </div>
        )}

        {/* 5. Innings Extra Summary Strip */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-3.5 shadow-sm border border-slate-100 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200">
          <span>
            InnigsExtra : {totalExtrasCount} ({currentInningScore?.extras?.wides || 0} WD,{' '}
            {currentInningScore?.extras?.noBalls || 0} No, {currentInningScore?.extras?.byes || 0} B)
          </span>
        </div>
      </div>

      {/* 🔴 WICKET & HOW OUT & NEW BATSMAN MODAL */}
      {showWicketModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 max-w-md w-full space-y-4 text-slate-900 dark:text-white shadow-2xl animate-in zoom-in-95 max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-rose-600" />
                <h3 className="font-black text-base text-[#111c82] dark:text-white">
                  Batsman Out (Fall of Wicket)
                </h3>
              </div>
              <button
                onClick={() => setShowWicketModal(false)}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              {/* 1. Who is Out? */}
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  1. Who is Out? (کون آؤٹ ہوا؟)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setWicketDismissedPlayerId(strikerId)}
                    className={`p-2.5 rounded-xl border text-left font-bold transition-all ${
                      wicketDismissedPlayerId === strikerId
                        ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-700 dark:text-rose-300 font-black'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span className="text-[10px] block text-slate-500">Striker *</span>
                    {strikerName}
                  </button>

                  <button
                    type="button"
                    onClick={() => setWicketDismissedPlayerId(nonStrikerId)}
                    className={`p-2.5 rounded-xl border text-left font-bold transition-all ${
                      wicketDismissedPlayerId === nonStrikerId
                        ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-700 dark:text-rose-300 font-black'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span className="text-[10px] block text-slate-500">Non-Striker</span>
                    {nonStrikerName}
                  </button>
                </div>
              </div>

              {/* 2. How Out? */}
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  2. How Out? (کیسے آؤٹ ہوا؟)
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'bowled', label: 'Bowled' },
                    { id: 'caught', label: 'Caught' },
                    { id: 'lbw', label: 'LBW' },
                    { id: 'run_out', label: 'Run Out' },
                    { id: 'stumped', label: 'Stumped' },
                    { id: 'hit_wicket', label: 'Hit Wicket' },
                    { id: 'retired_hurt', label: 'Retired' },
                  ].map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setWicketType(w.id)}
                      className={`p-2 rounded-xl border text-xs font-bold transition-all text-center ${
                        wicketType === w.id
                          ? 'bg-[#111c82] text-white border-[#111c82] shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {w.label}
                    </button>
                  ))}
                </div>

                {(wicketType === 'caught' || wicketType === 'run_out' || wicketType === 'stumped') && (
                  <div className="pt-2">
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      {wicketType === 'stumped' ? 'Wicketkeeper Name' : 'Fielder Name'}
                    </label>
                    <input
                      type="text"
                      value={fielderName}
                      onChange={(e) => setFielderName(e.target.value)}
                      placeholder="Enter fielder name"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2 font-bold text-slate-900 dark:text-white"
                    />
                  </div>
                )}
              </div>

              {/* 3. New Batsman Name */}
              <div className="space-y-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                <label className="font-extrabold text-[#111c82] dark:text-blue-400 block">
                  3. Next Batsman (نیا بیٹسمین)
                </label>

                <select
                  value={selectedNextBatsmanId}
                  onChange={(e) => {
                    setSelectedNextBatsmanId(e.target.value);
                    if (e.target.value) setCustomNextBatsmanName('');
                  }}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold text-slate-900 dark:text-white"
                >
                  <option value="">-- Select from Squad --</option>
                  {allAvailableBatters
                    .filter((p) => p.id !== strikerId && p.id !== nonStrikerId)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                </select>

                <div className="relative flex py-0.5 items-center">
                  <div className="flex-grow border-t border-slate-200 dark:border-slate-700"></div>
                  <span className="flex-shrink mx-2 text-[10px] uppercase font-bold text-slate-400">Or Type Name</span>
                  <div className="flex-grow border-t border-slate-200 dark:border-slate-700"></div>
                </div>

                <input
                  type="text"
                  value={customNextBatsmanName}
                  onChange={(e) => {
                    setCustomNextBatsmanName(e.target.value);
                    if (e.target.value) setSelectedNextBatsmanId('');
                  }}
                  placeholder="Type new batsman name directly..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-[#111c82]/40 rounded-xl p-2.5 font-black text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setShowWicketModal(false)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmWicket}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black shadow-md"
              >
                Confirm Wicket
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🏏 NEXT BOWLER SELECTION MODAL */}
      {showBowlerModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 max-w-md w-full space-y-4 text-slate-900 dark:text-white shadow-2xl animate-in zoom-in-95 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-[#111c82] dark:text-blue-400" />
                <h3 className="font-black text-base text-[#111c82] dark:text-white">
                  Select Next Bowler (اگلا بولر)
                </h3>
              </div>
              <button
                onClick={() => setShowBowlerModal(false)}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Select from Bowling Squad
                </label>
                <select
                  value={selectedNextBowlerId}
                  onChange={(e) => {
                    setSelectedNextBowlerId(e.target.value);
                    if (e.target.value) setCustomNextBowlerName('');
                  }}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-bold text-slate-900 dark:text-white"
                >
                  <option value="">-- Choose Bowler --</option>
                  {allAvailableBowlers.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} {p.id === bowlerId ? '(Last Bowler)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative flex py-0.5 items-center">
                <div className="flex-grow border-t border-slate-200 dark:border-slate-700"></div>
                <span className="flex-shrink mx-2 text-[10px] uppercase font-bold text-slate-400">Or Type Name</span>
                <div className="flex-grow border-t border-slate-200 dark:border-slate-700"></div>
              </div>

              <div>
                <input
                  type="text"
                  value={customNextBowlerName}
                  onChange={(e) => {
                    setCustomNextBowlerName(e.target.value);
                    if (e.target.value) setSelectedNextBowlerId('');
                  }}
                  placeholder="Type new bowler name (e.g. Shaheen, Haris)..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-[#111c82]/40 rounded-xl p-3 font-black text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setShowBowlerModal(false)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmBowler}
                disabled={!selectedNextBowlerId && !customNextBowlerName.trim()}
                className="px-5 py-2 bg-[#111c82] hover:bg-[#0c1566] text-white rounded-xl text-xs font-black shadow-md disabled:opacity-50"
              >
                Start Over
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULL SCORECARD MODAL */}
      {showScorecardModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-4 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-base font-black text-[#111c82] dark:text-white">
                Official Match Scorecard
              </h2>
              <button
                onClick={() => setShowScorecardModal(false)}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <MatchScorecardView match={match} />
          </div>
        </div>
      )}

      {/* FINISH MATCH & SUBMIT RESULT MODAL */}
      {showEndInningsModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                <h3 className="font-black text-base text-[#111c82] dark:text-white">
                  Finish Match & Submit Result
                </h3>
              </div>
              <button
                onClick={() => setShowEndInningsModal(false)}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Winning Team
                </label>
                <select
                  value={winnerTeamId}
                  onChange={(e) => setWinnerTeamId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold text-slate-900 dark:text-white"
                >
                  <option value={match.teamAId}>{match.teamAName} (Winner)</option>
                  <option value={match.teamBId}>{match.teamBName} (Winner)</option>
                  <option value="tie">Match Tied / No Result</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Player of the Match
                </label>
                <select
                  value={playerOfTheMatch}
                  onChange={(e) => setPlayerOfTheMatch(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold text-slate-900 dark:text-white"
                >
                  <option value="">Select Performer</option>
                  {[...allAvailableBatters, ...allAvailableBowlers].map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Official Result Text
                </label>
                <input
                  type="text"
                  value={customResultText}
                  onChange={(e) => setCustomResultText(e.target.value)}
                  placeholder="e.g. Azad Tigers won by 24 runs"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setShowEndInningsModal(false)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitResult}
                className="px-5 py-2 bg-[#111c82] hover:bg-[#0c1566] text-white rounded-xl text-xs font-black shadow-md flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" /> Submit to ACB Board
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
