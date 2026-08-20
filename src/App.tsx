import React, { useEffect, useState } from 'react';
import { ACBProvider, useACB } from './context/ACBContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { TeamFormModal } from './components/TeamFormModal';
import { PlayerFormModal } from './components/PlayerFormModal';
import { MatchFormModal } from './components/MatchFormModal';
import { TournamentFormModal } from './components/TournamentFormModal';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { DatabaseSchemaModal } from './components/DatabaseSchemaModal';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';
import { Shield, Trophy, Activity, Users } from 'lucide-react';

import { HomeView } from './views/HomeView';
import { DashboardView } from './views/DashboardView';
import { MatchesView } from './views/MatchesView';
import { TeamsView } from './views/TeamsView';
import { PlayersView } from './views/PlayersView';
import { TournamentsView } from './views/TournamentsView';
import { RankingsView } from './views/RankingsView';
import { StatsView } from './views/StatsView';
import { AdminPanel } from './views/AdminPanel';

const AppContent: React.FC = () => {
  const { theme } = useACB();
  const { currentUser } = useAuth();

  const [currentView, setCurrentView] = useState('home');
  const [selectedMatchId, setSelectedMatchId] = useState<string | undefined>(undefined);

  // Modals
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [showPlayerModal, setShowPlayerModal] = useState(false);
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [showTournamentModal, setShowTournamentModal] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [showSchemaModal, setShowSchemaModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Global Keyboard Listener for Cmd+K Search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowSearchModal((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSelectEntityFromSearch = (
    type: 'team' | 'player' | 'match' | 'tournament',
    id: string
  ) => {
    if (type === 'team') setCurrentView('teams');
    if (type === 'player') setCurrentView('players');
    if (type === 'match') {
      setSelectedMatchId(id);
      setCurrentView('matches');
    }
    if (type === 'tournament') setCurrentView('tournaments');
  };

  // Mandatory Login / Sign Up Gate if user is not authenticated
  if (!currentUser) {
    return (
      <div className={`min-h-screen flex flex-col justify-between font-sans transition-colors duration-200 ${theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
        <header className="border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white shadow-lg">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-black text-lg text-slate-900 dark:text-white leading-none">AZAD CRICKET BOARD</h1>
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-widest">Official Portal</span>
            </div>
          </div>
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Sign In Required
          </div>
        </header>

        <main className="flex-1 flex flex-col items-center justify-center p-4 relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center z-10">
            <div className="space-y-6 text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                <Shield className="w-4 h-4" /> Secure Member Authentication
              </div>
              
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
                Welcome to Azad Cricket Board (ACB)
              </h2>

              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Log in or create an account to view official fixtures, live ball-by-ball scorecards, team squad rosters, player stats, and league rankings.
              </p>

              <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
                <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center gap-2 shadow-sm">
                  <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="font-bold text-slate-700 dark:text-slate-300">Live Scoring</span>
                </div>
                <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center gap-2 shadow-sm">
                  <Users className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span className="font-bold text-slate-700 dark:text-slate-300">Team Rosters</span>
                </div>
              </div>
            </div>

            {/* Render Mandatory Auth Form */}
            <div className="w-full">
              <AuthModal allowClose={false} />
            </div>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  return (
    <div className={`min-h-screen font-sans transition-colors duration-200 ${theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      {/* Navigation Bar */}
      <Navbar
        currentView={currentView}
        setCurrentView={setCurrentView}
        onOpenSearch={() => setShowSearchModal(true)}
        onOpenSchema={() => setShowSchemaModal(true)}
        onOpenAuth={() => setShowAuthModal(true)}
      />

      {/* Main View Container */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 pt-4 sm:pt-6">
        {currentView === 'home' && (
          <HomeView
            onOpenTeamModal={() => setShowTeamModal(true)}
            onOpenPlayerModal={() => setShowPlayerModal(true)}
            onSelectView={setCurrentView}
            onSelectMatch={(id) => {
              setSelectedMatchId(id);
              setCurrentView('matches');
            }}
          />
        )}

        {currentView === 'dashboard' && <DashboardView />}

        {currentView === 'matches' && (
          <MatchesView
            onOpenMatchModal={() => setShowMatchModal(true)}
            selectedMatchId={selectedMatchId}
          />
        )}

        {currentView === 'teams' && (
          <TeamsView onOpenTeamModal={() => setShowTeamModal(true)} />
        )}

        {currentView === 'players' && (
          <PlayersView onOpenPlayerModal={() => setShowPlayerModal(true)} />
        )}

        {currentView === 'tournaments' && (
          <TournamentsView onOpenTournamentModal={() => setShowTournamentModal(true)} />
        )}

        {currentView === 'rankings' && <RankingsView />}

        {currentView === 'stats' && <StatsView />}

        {currentView === 'admin_panel' && <AdminPanel />}
      </main>

      {/* Footer */}
      <Footer />

      {/* Modals */}
      {showTeamModal && <TeamFormModal onClose={() => setShowTeamModal(false)} />}
      {showPlayerModal && <PlayerFormModal onClose={() => setShowPlayerModal(false)} />}
      {showMatchModal && <MatchFormModal onClose={() => setShowMatchModal(false)} />}
      {showTournamentModal && <TournamentFormModal onClose={() => setShowTournamentModal(false)} />}
      {showSearchModal && (
        <GlobalSearchModal
          onClose={() => setShowSearchModal(false)}
          onSelectEntity={handleSelectEntityFromSearch}
        />
      )}
      {showSchemaModal && <DatabaseSchemaModal onClose={() => setShowSchemaModal(false)} />}
      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <ACBProvider>
        <AppContent />
      </ACBProvider>
    </AuthProvider>
  );
}
