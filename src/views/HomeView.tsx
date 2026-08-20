import React from 'react';
import { useACB } from '../context/ACBContext';
import { HeroSection } from '../components/HeroSection';
import { Award, Calendar, ChevronRight, ShieldCheck, Trophy, Users, Zap } from 'lucide-react';

interface HomeViewProps {
  onOpenTeamModal: () => void;
  onOpenPlayerModal: () => void;
  onSelectView: (view: string) => void;
  onSelectMatch: (matchId: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onOpenTeamModal,
  onOpenPlayerModal,
  onSelectView,
  onSelectMatch,
}) => {
  const { matches, teams, players, tournaments, announcements } = useACB();

  const approvedTeams = teams.filter((t) => t.status === 'approved');
  const approvedPlayers = players.filter((p) => p.status === 'approved');

  const liveMatches = matches.filter((m) => m.status === 'live');
  const upcomingMatches = matches.filter((m) => m.status === 'upcoming');
  const recentMatches = matches.filter((m) => m.status === 'completed');

  const topBatters = [...approvedPlayers].sort((a, b) => b.runs - a.runs).slice(0, 3);
  const topBowlers = [...approvedPlayers].sort((a, b) => b.wickets - a.wickets).slice(0, 3);

  return (
    <div className="space-y-10 pb-12">
      {/* Hero Banner */}
      <HeroSection
        onOpenTeamModal={onOpenTeamModal}
        onOpenPlayerModal={onOpenPlayerModal}
        onSelectView={onSelectView}
      />

      {/* Announcements Marquee Banner */}
      {announcements.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-lg dark:shadow-xl flex flex-wrap items-center justify-between gap-4 transition-colors">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-amber-500/10 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-xs font-black uppercase tracking-wider shrink-0">
              ANNOUNCEMENT
            </span>
            <div>
              <div className="font-extrabold text-sm text-slate-900 dark:text-white">{announcements[0].title}</div>
              <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-1">{announcements[0].content}</p>
            </div>
          </div>

          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
            {new Date(announcements[0].createdAt).toLocaleDateString()}
          </span>
        </div>
      )}

      {/* Live & Upcoming Matches Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-xl font-black text-slate-900 dark:text-white">Live & Featured Matches</h2>
          </div>
          <button
            onClick={() => onSelectView('matches')}
            className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 flex items-center gap-1 cursor-pointer"
          >
            View All Matches <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {matches.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-3 shadow-sm">
            <Zap className="w-10 h-10 text-emerald-500 mx-auto opacity-50" />
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">No Matches Scheduled Yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">Create and schedule your first tournament fixture or live bilateral match.</p>
            <button
              onClick={() => onSelectView('matches')}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow cursor-pointer inline-flex items-center gap-1.5"
            >
              <Zap className="w-3.5 h-3.5" /> Schedule Fixture
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {matches.slice(0, 3).map((match) => (
              <div
                key={match.id}
                onClick={() => onSelectMatch(match.id)}
                className="bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-850 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/40 rounded-2xl p-5 shadow-sm dark:shadow-xl transition-all cursor-pointer space-y-4 group"
              >
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-3 text-xs">
                  <span
                    className={`px-2.5 py-0.5 rounded font-black uppercase tracking-wider text-[10px] ${
                      match.status === 'live'
                        ? 'bg-rose-600 text-white animate-pulse'
                        : match.status === 'completed'
                        ? 'bg-slate-100 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400'
                        : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {match.status}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 truncate max-w-[150px]">{match.ground}</span>
                </div>

                {/* Team Scores */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <img src={match.teamALogo} alt="" className="w-7 h-7 rounded-full object-cover border border-slate-200 dark:border-slate-700" />
                      <span className="font-extrabold text-sm text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400">{match.teamAName}</span>
                    </div>
                    <span className="font-black text-base text-slate-900 dark:text-white">
                      {match.teamAScore?.runs || 0}/{match.teamAScore?.wickets || 0}
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400 ml-1">({match.teamAScore?.overs || 0} ov)</span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <img src={match.teamBLogo} alt="" className="w-7 h-7 rounded-full object-cover border border-slate-200 dark:border-slate-700" />
                      <span className="font-extrabold text-sm text-slate-700 dark:text-slate-300">{match.teamBName}</span>
                    </div>
                    <span className="font-black text-base text-slate-700 dark:text-slate-300">
                      {match.teamBScore?.runs || 0}/{match.teamBScore?.wickets || 0}
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400 ml-1">({match.teamBScore?.overs || 0} ov)</span>
                    </span>
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-950/80 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800/80 text-[11px] text-slate-600 dark:text-slate-300 flex items-center justify-between">
                  <span>{match.result || match.time}</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold group-hover:translate-x-1 transition-transform">Scorecard →</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Top Players Showcase */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500 dark:text-amber-400" />
            <h2 className="text-xl font-black text-slate-900 dark:text-white">ACB Top Performers</h2>
          </div>
          <button
            onClick={() => onSelectView('rankings')}
            className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:text-amber-500 flex items-center gap-1 cursor-pointer"
          >
            Official Rankings <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {approvedPlayers.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-3 shadow-sm">
            <Award className="w-10 h-10 text-amber-500 mx-auto opacity-50" />
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">No Players Registered Yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">Register players to track batting, bowling, rankings, and match MVPs.</p>
            <button
              onClick={onOpenPlayerModal}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow cursor-pointer inline-flex items-center gap-1.5"
            >
              <Award className="w-3.5 h-3.5" /> Register Player
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Top Batters */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm dark:shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="font-black text-xs uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Top Run Scorers</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase">Career Runs</span>
              </div>
              <div className="space-y-2">
                {topBatters.map((p, idx) => (
                  <div key={p.id} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/60">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-black text-xs flex items-center justify-center">
                        #{idx + 1}
                      </span>
                      <img src={p.photoUrl} alt="" className="w-8 h-8 rounded-full object-cover" />
                      <div>
                        <div className="font-extrabold text-sm text-slate-900 dark:text-white">{p.name}</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">{p.teamName || 'Free Agent'} | Avg: {p.average}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-black text-emerald-600 dark:text-emerald-400 text-sm">{p.runs}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">SR: {p.strikeRate}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Bowlers */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm dark:shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="font-black text-xs uppercase tracking-wider text-amber-600 dark:text-amber-400">Top Wicket Takers</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase">Wickets</span>
              </div>
              <div className="space-y-2">
                {topBowlers.map((p, idx) => (
                  <div key={p.id} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/60">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 font-black text-xs flex items-center justify-center">
                        #{idx + 1}
                      </span>
                      <img src={p.photoUrl} alt="" className="w-8 h-8 rounded-full object-cover" />
                      <div>
                        <div className="font-extrabold text-sm text-slate-900 dark:text-white">{p.name}</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">{p.teamName || 'Free Agent'} | Econ: {p.economy}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-black text-amber-600 dark:text-amber-400 text-sm">{p.wickets} Wkts</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">Avg: {p.bowlingAverage}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Tournaments Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            <h2 className="text-xl font-black text-slate-900 dark:text-white">Active Tournaments</h2>
          </div>
          <button
            onClick={() => onSelectView('tournaments')}
            className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:text-purple-500 flex items-center gap-1 cursor-pointer"
          >
            View Tournaments <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {tournaments.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-3 shadow-sm">
            <Trophy className="w-10 h-10 text-purple-500 mx-auto opacity-50" />
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">No Tournaments Created Yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">Create a tournament championship and register clubs to generate standings.</p>
            <button
              onClick={() => onSelectView('tournaments')}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow cursor-pointer inline-flex items-center gap-1.5"
            >
              <Trophy className="w-3.5 h-3.5" /> Create Tournament
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {tournaments.map((tr) => (
              <div
                key={tr.id}
                onClick={() => onSelectView('tournaments')}
                className="relative overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm dark:shadow-xl space-y-3 cursor-pointer group hover:border-purple-500/40 transition-all"
              >
                <div className="flex items-center gap-4">
                  <img src={tr.logoUrl} alt="" className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700" />
                  <div>
                    <div className="font-extrabold text-base text-slate-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-300 transition-colors">{tr.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{tr.venue} | Format: {tr.format}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                  <span>Teams: <strong>{tr.teamsCount}</strong></span>
                  <span>Prize / Fee: <strong>PKR {tr.entryFee.toLocaleString()}</strong></span>
                  <span className="px-2 py-0.5 rounded bg-purple-500/10 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 font-bold uppercase text-[10px]">{tr.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
};
