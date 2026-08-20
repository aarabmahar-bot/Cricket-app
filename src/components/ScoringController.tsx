import React, { useState } from 'react';
import { useACB } from '../context/ACBContext';
import { ExtraType, Match, ShotZone, WicketType } from '../types';

interface ScoringControllerProps {
  match: Match;
  onBallRecorded?: () => void;
  onWicketTriggered?: () => void;
  children?: (controllerState: ReturnType<typeof useScoringControllerState>) => React.ReactNode;
}

export function useScoringControllerState(match: Match) {
  const { recordBall, undoBall, players, showToast } = useACB();

  const currentInnings = match.currentInnings;
  const battingTeamId = currentInnings === 1 ? match.teamAId : match.teamBId;
  const bowlingTeamId = currentInnings === 1 ? match.teamBId : match.teamAId;
  const currentScore = currentInnings === 1 ? match.teamAScore : match.teamBScore;

  const allApproved = players.filter((p) => p.status === 'approved');
  const battingSquad = allApproved.filter((p) => p.teamId === battingTeamId).length > 0
    ? allApproved.filter((p) => p.teamId === battingTeamId)
    : allApproved;
  const bowlingSquad = allApproved.filter((p) => p.teamId === bowlingTeamId).length > 0
    ? allApproved.filter((p) => p.teamId === bowlingTeamId)
    : allApproved;

  const activeStrikerEntry = currentScore?.battingCard.find((b) => b.isBatting && b.isStriker);
  const activeNonStrikerEntry = currentScore?.battingCard.find((b) => b.isBatting && !b.isStriker);
  const activeBowlerEntry = currentScore?.bowlingCard.find((bw) => bw.isCurrentBowler);

  const [strikerId, setStrikerId] = useState<string>(
    activeStrikerEntry?.playerId || battingSquad[0]?.id || allApproved[0]?.id || 'p1'
  );
  const [nonStrikerId, setNonStrikerId] = useState<string>(
    activeNonStrikerEntry?.playerId || battingSquad[1]?.id || allApproved[1]?.id || 'p2'
  );
  const [bowlerId, setBowlerId] = useState<string>(
    activeBowlerEntry?.playerId || bowlingSquad[0]?.id || allApproved[2]?.id || 'bw1'
  );

  // Checkbox inputs
  const [isWicketChecked, setIsWicketChecked] = useState(false);
  const [isWideChecked, setIsWideChecked] = useState(false);
  const [isNBChecked, setIsNBChecked] = useState(false);
  const [isByesChecked, setIsByesChecked] = useState(false);
  const [isLegByChecked, setIsLegByChecked] = useState(false);
  const [selectedShotZone, setSelectedShotZone] = useState<ShotZone | undefined>('cover');

  // Wicket modal state
  const [showWicketModal, setShowWicketModal] = useState(false);
  const [pendingRunForWicket, setPendingRunForWicket] = useState(0);
  const [wicketType, setWicketType] = useState<WicketType>('caught');
  const [outPlayerId, setOutPlayerId] = useState<string>('');
  const [fielderName, setFielderName] = useState<string>('');
  const [newBatsmanId, setNewBatsmanId] = useState<string>('');

  const strikerObj = battingSquad.find((p) => p.id === strikerId) || allApproved.find((p) => p.id === strikerId);
  const strikerName = strikerObj?.name || 'Striker';

  const nonStrikerObj = battingSquad.find((p) => p.id === nonStrikerId) || allApproved.find((p) => p.id === nonStrikerId);
  const nonStrikerName = nonStrikerObj?.name || 'Non-Striker';

  const bowlerObj = bowlingSquad.find((p) => p.id === bowlerId) || allApproved.find((p) => p.id === bowlerId);
  const bowlerName = bowlerObj?.name || 'Bowler';

  // Keypad Run Record Logic (Wides, No Balls, Byes, Leg Byes, Overs)
  const processKeypadRun = (runsScored: number) => {
    // Resolve safe player selections
    let effStrikerId = strikerId || battingSquad[0]?.id || 'p1';
    let effNonStrikerId = nonStrikerId;
    if (!effNonStrikerId || effNonStrikerId === effStrikerId) {
      effNonStrikerId = battingSquad.find((p) => p.id !== effStrikerId)?.id || 'p2';
    }
    let effBowlerId = bowlerId || bowlingSquad[0]?.id || 'bw1';

    if (effStrikerId !== strikerId) setStrikerId(effStrikerId);
    if (effNonStrikerId !== nonStrikerId) setNonStrikerId(effNonStrikerId);
    if (effBowlerId !== bowlerId) setBowlerId(effBowlerId);

    const effStrikerName = battingSquad.find((p) => p.id === effStrikerId)?.name || 'Striker';
    const effNonStrikerName = battingSquad.find((p) => p.id === effNonStrikerId)?.name || 'Non-Striker';
    const effBowlerName = bowlingSquad.find((p) => p.id === effBowlerId)?.name || 'Bowler';

    // If Wicket is toggled, pop modal for out player details
    if (isWicketChecked) {
      setPendingRunForWicket(runsScored);
      setOutPlayerId(effStrikerId);
      setFielderName('');
      const battedIds = (currentScore?.battingCard || []).map((b) => b.playerId);
      const nextBatsman = battingSquad.find(
        (p) => !battedIds.includes(p.id) && p.id !== effStrikerId && p.id !== effNonStrikerId
      );
      setNewBatsmanId(nextBatsman?.id || '');
      setShowWicketModal(true);
      return;
    }

    // Determine Extra Logic
    let extraType: ExtraType = 'none';
    let extraRuns = 0;

    if (isWideChecked) {
      extraType = 'wide';
      extraRuns = runsScored;
    } else if (isNBChecked) {
      extraType = 'no_ball';
      extraRuns = runsScored;
    } else if (isByesChecked) {
      extraType = 'bye';
      extraRuns = runsScored;
    } else if (isLegByChecked) {
      extraType = 'leg_bye';
      extraRuns = runsScored;
    }

    const runsOffBat = extraType === 'none' || extraType === 'no_ball' ? runsScored : 0;

    let commentary = `${effBowlerName} to ${effStrikerName}, `;
    if (extraType === 'wide') commentary += `WIDE ball (+${1 + runsScored} run)`;
    else if (extraType === 'no_ball') commentary += `NO BALL (+1 extra, ${runsScored} off bat)`;
    else if (extraType === 'bye') commentary += `${runsScored} BYE run(s)`;
    else if (extraType === 'leg_bye') commentary += `${runsScored} LEG BYE run(s)`;
    else if (runsScored === 6) commentary += `SIX RUNS! Smashed high!`;
    else if (runsScored === 4) commentary += `FOUR RUNS! Pierced boundary!`;
    else if (runsScored === 0) commentary += `no run. Defended.`;
    else commentary += `${runsScored} run(s) taken.`;

    recordBall(match.id, {
      matchId: match.id,
      innings: currentInnings,
      overNumber: currentScore?.overs || 0,
      ballNumber: (currentScore?.ballsInCurrentOver || 0) + 1,
      strikerId: effStrikerId,
      strikerName: effStrikerName,
      nonStrikerId: effNonStrikerId,
      nonStrikerName: effNonStrikerName,
      bowlerId: effBowlerId,
      bowlerName: effBowlerName,
      runs: runsOffBat,
      extraType,
      extraRuns,
      isWicket: false,
      wicketType: 'none',
      shotZone: selectedShotZone,
      commentary,
    });

    // Reset extras after delivery
    setIsWideChecked(false);
    setIsNBChecked(false);
    setIsByesChecked(false);
    setIsLegByChecked(false);

    // Rotate strike on odd runs
    const totalRunsThisBall = extraType === 'wide' ? 1 + runsScored : runsScored;
    if (totalRunsThisBall % 2 === 1) {
      setStrikerId(effNonStrikerId);
      setNonStrikerId(effStrikerId);
    }

    // Over completion (6 legal deliveries)
    if (extraType !== 'wide' && extraType !== 'no_ball' && (currentScore?.ballsInCurrentOver || 0) === 5) {
      setStrikerId(effNonStrikerId);
      setNonStrikerId(effStrikerId);
      showToast('Over Complete', '6 legal deliveries completed. Strike rotated!', 'info');
    }
  };

  // Confirm Wicket
  const confirmWicket = () => {
    const dismissedId = outPlayerId || strikerId;
    const dismissedObj = battingSquad.find((p) => p.id === dismissedId) || allApproved.find((p) => p.id === dismissedId);
    const dismissedName = dismissedObj?.name || strikerName;

    recordBall(match.id, {
      matchId: match.id,
      innings: currentInnings,
      overNumber: currentScore?.overs || 0,
      ballNumber: (currentScore?.ballsInCurrentOver || 0) + 1,
      strikerId,
      strikerName,
      nonStrikerId,
      nonStrikerName,
      bowlerId,
      bowlerName,
      runs: pendingRunForWicket,
      extraType: isWideChecked ? 'wide' : isNBChecked ? 'no_ball' : 'none',
      extraRuns: 0,
      isWicket: true,
      wicketType,
      outPlayerId: dismissedId,
      outPlayerName: dismissedName,
      fielderName: fielderName || undefined,
      shotZone: selectedShotZone,
      commentary: `OUT! ${wicketType.toUpperCase()}! ${dismissedName} departs!`,
    });

    if (newBatsmanId) {
      if (dismissedId === strikerId) setStrikerId(newBatsmanId);
      else setNonStrikerId(newBatsmanId);
    }

    setIsWicketChecked(false);
    setIsWideChecked(false);
    setIsNBChecked(false);
    setShowWicketModal(false);
    setPendingRunForWicket(0);
  };

  const swapStrike = () => {
    const temp = strikerId;
    setStrikerId(nonStrikerId);
    setNonStrikerId(temp);
    showToast('Strike Swapped', 'Striker and Non-Striker swapped.', 'info');
  };

  return {
    strikerId,
    setStrikerId,
    nonStrikerId,
    setNonStrikerId,
    bowlerId,
    setBowlerId,
    strikerName,
    nonStrikerName,
    bowlerName,
    battingSquad,
    bowlingSquad,
    isWicketChecked,
    setIsWicketChecked,
    isWideChecked,
    setIsWideChecked,
    isNBChecked,
    setIsNBChecked,
    isByesChecked,
    setIsByesChecked,
    isLegByChecked,
    setIsLegByChecked,
    selectedShotZone,
    setSelectedShotZone,
    processKeypadRun,
    confirmWicket,
    swapStrike,
    undoBall: () => undoBall(match.id),
    showWicketModal,
    setShowWicketModal,
    wicketType,
    setWicketType,
    outPlayerId,
    setOutPlayerId,
    fielderName,
    setFielderName,
    newBatsmanId,
    setNewBatsmanId,
  };
}

export const ScoringController: React.FC<ScoringControllerProps> = ({
  match,
  children,
}) => {
  const controller = useScoringControllerState(match);

  if (children) {
    return <>{children(controller)}</>;
  }

  return (
    <div className="bg-white p-4 rounded-2xl shadow border border-slate-200 text-slate-800 space-y-3">
      <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
        Scoring Controller Active
      </div>

      {/* Checkboxes */}
      <div className="flex items-center justify-between text-xs font-semibold">
        <label className="flex items-center gap-1">
          <input
            type="checkbox"
            checked={controller.isWicketChecked}
            onChange={() => controller.setIsWicketChecked(!controller.isWicketChecked)}
            className="rounded text-emerald-600 focus:ring-emerald-500"
          />
          Wicket
        </label>
        <label className="flex items-center gap-1">
          <input
            type="checkbox"
            checked={controller.isWideChecked}
            onChange={() => controller.setIsWideChecked(!controller.isWideChecked)}
            className="rounded text-emerald-600 focus:ring-emerald-500"
          />
          Wide
        </label>
        <label className="flex items-center gap-1">
          <input
            type="checkbox"
            checked={controller.isNBChecked}
            onChange={() => controller.setIsNBChecked(!controller.isNBChecked)}
            className="rounded text-emerald-600 focus:ring-emerald-500"
          />
          NB
        </label>
        <label className="flex items-center gap-1">
          <input
            type="checkbox"
            checked={controller.isByesChecked}
            onChange={() => controller.setIsByesChecked(!controller.isByesChecked)}
            className="rounded text-emerald-600 focus:ring-emerald-500"
          />
          Byes
        </label>
        <label className="flex items-center gap-1">
          <input
            type="checkbox"
            checked={controller.isLegByChecked}
            onChange={() => controller.setIsLegByChecked(!controller.isLegByChecked)}
            className="rounded text-emerald-600 focus:ring-emerald-500"
          />
          LegBy
        </label>
      </div>

      {/* Keypad (live-scoring-container) */}
      <div className="live-scoring-container w-full bg-slate-900/90 border border-slate-800 rounded-2xl p-2 sm:p-3 space-y-2">
        <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-1">
          Scoring Pad
        </div>
        <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
          {[0, 1, 2].map((num) => (
            <button
              key={num}
              onClick={() => controller.processKeypadRun(num)}
              className="min-h-[48px] bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 active:scale-95 active:ring-2 active:ring-emerald-300/50 transition-all text-white font-black text-lg sm:text-xl rounded-xl shadow cursor-pointer touch-manipulation select-none"
            >
              {num}
            </button>
          ))}
          <button
            onClick={controller.swapStrike}
            className="min-h-[48px] bg-emerald-800 hover:bg-emerald-700 active:bg-emerald-900 active:scale-95 transition-all text-emerald-100 font-bold text-xs rounded-xl uppercase tracking-wider cursor-pointer touch-manipulation select-none"
          >
            SWAP
          </button>

          {[3, 4, 6].map((num) => (
            <button
              key={num}
              onClick={() => controller.processKeypadRun(num)}
              className={`min-h-[48px] font-black text-lg sm:text-xl rounded-xl shadow cursor-pointer touch-manipulation select-none transition-all active:scale-95 active:ring-2 ${
                num === 4
                  ? 'bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-slate-950 active:ring-amber-200'
                  : num === 6
                  ? 'bg-cyan-500 hover:bg-cyan-400 active:bg-cyan-600 text-slate-950 active:ring-cyan-200'
                  : 'bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white active:ring-emerald-300'
              }`}
            >
              {num}
            </button>
          ))}
          <button
            onClick={controller.undoBall}
            className="min-h-[48px] bg-rose-700 hover:bg-rose-600 active:bg-rose-800 active:scale-95 transition-all text-white font-bold text-xs rounded-xl uppercase tracking-wider cursor-pointer touch-manipulation select-none"
          >
            UNDO
          </button>
        </div>
      </div>
    </div>
  );
};
