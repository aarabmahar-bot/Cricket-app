import React, { useState } from 'react';
import { useACB } from '../context/ACBContext';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import {
  Bell,
  Calendar,
  CheckCheck,
  ChevronDown,
  Database,
  Globe,
  LayoutDashboard,
  LogOut,
  Moon,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sun,
  Trophy,
  UserCheck,
  Users,
  Zap,
} from 'lucide-react';

interface NavbarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  onOpenSearch: () => void;
  onOpenSchema: () => void;
  onOpenAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  setCurrentView,
  onOpenSearch,
  onOpenSchema,
  onOpenAuth,
}) => {
  const { notifications, markNotificationRead, clearAllNotifications, theme, toggleTheme, siteSettings } = useACB();
  const { currentUser, role, setRole, logout, users, switchUserAccount } = useAuth();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleRoleSwitch = (newRole: UserRole) => {
    setRole(newRole);
    // Find matching default user for smooth account state switch
    const match = users.find((u) => u.role === newRole);
    if (match) switchUserAccount(match.id);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Top Banner: Quick Live Score Marquee & Role Switcher */}
      <div className="bg-emerald-950/90 text-emerald-200 text-xs py-1 px-3 sm:px-4 border-b border-emerald-800/40 flex items-center justify-between gap-2 font-medium overflow-hidden">
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-hidden min-w-0">
          <span className="px-1.5 py-0.5 bg-rose-600 text-white font-extrabold rounded text-[9px] sm:text-[10px] uppercase animate-pulse shrink-0">
            LIVE
          </span>
          <span className="truncate text-[10px] sm:text-[11px] text-emerald-300 font-semibold">
            Azad Tigers 148/3 (16.4 ov) vs Karachi Kings Elite | Azad Premier League 2026
          </span>
        </div>

        {/* Role Switcher */}
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[9px] sm:text-[10px] uppercase font-bold text-slate-400 hidden sm:inline">Current Role:</span>
          <div className="flex items-center bg-slate-900 rounded-md p-0.5 border border-slate-700">
            {(['super_admin', 'user'] as UserRole[]).map((r) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={`px-2 sm:px-2.5 py-0.5 rounded text-[9px] sm:text-[10px] font-extrabold uppercase transition-all ${
                  role === r
                    ? r === 'super_admin'
                      ? 'bg-amber-500 text-slate-950 shadow'
                      : 'bg-emerald-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {r === 'super_admin' ? 'Admin' : 'User'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Logo & Title */}
        <div
          onClick={() => setCurrentView('home')}
          className="flex items-center gap-2 sm:gap-3 cursor-pointer group min-w-0"
        >
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 p-0.5 shadow-lg group-hover:scale-105 transition-transform flex items-center justify-center shrink-0">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center font-black text-emerald-400 text-xs sm:text-lg">
              ACB
            </div>
          </div>
          <div className="min-w-0">
            <span className="font-black text-sm sm:text-xl tracking-tight text-slate-900 dark:text-white group-hover:text-emerald-500 transition-colors block leading-tight truncate">
              {siteSettings.websiteName || 'Azad Cricket Board'}
            </span>
            <span className="text-[9px] sm:text-[10px] font-bold tracking-widest uppercase text-emerald-600 dark:text-emerald-500 hidden sm:block">
              Official Cricket Management Platform
            </span>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-1 font-bold text-xs">
          {[
            { id: 'home', label: 'Home', icon: Globe },
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'matches', label: 'Live Matches', icon: Zap },
            { id: 'teams', label: 'Teams', icon: ShieldCheck },
            { id: 'players', label: 'Players', icon: Users },
            { id: 'tournaments', label: 'Tournaments', icon: Trophy },
            { id: 'rankings', label: 'Rankings', icon: UserCheck },
            { id: 'stats', label: 'Statistics', icon: Calendar },
            ...(role === 'super_admin'
              ? [{ id: 'admin_panel', label: 'Admin Portal', icon: ShieldAlert }]
              : []),
          ].map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id)}
                className={`px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all ${
                  isActive
                    ? 'bg-emerald-500/10 dark:bg-emerald-600/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 dark:border-emerald-500/40 shadow-sm font-extrabold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Action Controls (Search, Schema, Theme, Notifications, User Profile) */}
        <div className="flex items-center gap-2">
          {/* Global Search Button */}
          <button
            onClick={onOpenSearch}
            className="p-2 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-2 text-xs font-semibold"
            title="Search (Cmd+K)"
          >
            <Search className="w-4 h-4 text-emerald-500" />
            <span className="hidden md:inline font-mono text-[11px] text-slate-400 dark:text-slate-500">Cmd+K</span>
          </button>

          {/* Database Schema Button */}
          <button
            onClick={onOpenSchema}
            className="hidden sm:flex p-2 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-xl border border-slate-200 dark:border-slate-800 items-center gap-1.5 text-xs font-semibold"
            title="View Supabase Database Schema"
          >
            <Database className="w-4 h-4 text-cyan-500" />
            <span className="hidden xl:inline text-[11px]">SQL Schema</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl border border-slate-200 dark:border-slate-800 transition-colors"
            title="Toggle Light/Dark Theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600" />
            )}
          </button>

          {/* Notification Bell */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl border border-slate-200 dark:border-slate-800 relative"
            >
              <Bell className="w-4 h-4 text-slate-600 dark:text-slate-300" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-600 text-white rounded-full text-[10px] font-black flex items-center justify-center animate-bounce">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notification Drawer Dropdown */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-4 z-50 text-xs space-y-3 animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                  <span className="font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">Notifications</span>
                  {notifications.length > 0 && (
                    <button
                      onClick={clearAllNotifications}
                      className="text-[10px] text-slate-500 dark:text-slate-400 hover:text-rose-500 flex items-center gap-1 font-bold"
                    >
                      <CheckCheck className="w-3 h-3" /> Clear All
                    </button>
                  )}
                </div>

                <div className="max-h-64 overflow-y-auto space-y-2">
                  {notifications.length === 0 ? (
                    <div className="text-center py-6 text-slate-400 dark:text-slate-500">No new notifications</div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => markNotificationRead(n.id)}
                        className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                          n.read
                            ? 'bg-slate-50 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800/60 opacity-60'
                            : 'bg-emerald-50/50 dark:bg-slate-950 border-emerald-300 dark:border-emerald-500/40'
                        }`}
                      >
                        <div className="font-bold text-slate-900 dark:text-slate-100 flex items-center justify-between">
                          <span>{n.title}</span>
                          {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>}
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{n.message}</p>
                        <span className="text-[9px] text-slate-400 dark:text-slate-500 block mt-1">
                          {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile / Auth Switcher */}
          {currentUser ? (
            <div className="relative">
              <button
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center gap-2 p-1.5 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-left"
              >
                <img
                  src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'}
                  alt={currentUser.name}
                  className="w-7 h-7 rounded-lg object-cover"
                />
                <div className="hidden sm:block text-xs">
                  <div className="font-bold text-slate-900 dark:text-white truncate max-w-[100px]">{currentUser.name}</div>
                  <div className="text-[9px] font-bold uppercase text-emerald-600 dark:text-emerald-400">
                    {role === 'super_admin' ? 'Super Admin' : 'User'}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 hidden sm:block" />
              </button>

              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-2 z-50 text-xs space-y-1">
                  <div className="p-2 border-b border-slate-200 dark:border-slate-800">
                    <div className="font-bold text-slate-900 dark:text-white">{currentUser.name}</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">{currentUser.email}</div>
                  </div>
                  <button
                    onClick={() => {
                      setCurrentView('dashboard');
                      setShowUserDropdown(false);
                    }}
                    className="w-full text-left p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-slate-700 dark:text-slate-200"
                  >
                    User Dashboard
                  </button>
                  <button
                    onClick={() => {
                      logout();
                      setShowUserDropdown(false);
                    }}
                    className="w-full text-left p-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-900/30 text-rose-600 dark:text-rose-400 font-semibold flex items-center gap-2"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Log Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all"
            >
              Login / Signup
            </button>
          )}
        </div>
      </div>

      {/* Mobile Submenu Nav Bar */}
      <div className="lg:hidden flex items-center gap-1 px-4 py-2 bg-slate-100/90 dark:bg-slate-900/90 border-t border-slate-200 dark:border-slate-800 overflow-x-auto text-xs font-bold">
        {[
          { id: 'home', label: 'Home' },
          { id: 'dashboard', label: 'Dashboard' },
          { id: 'matches', label: 'Matches' },
          { id: 'teams', label: 'Teams' },
          { id: 'players', label: 'Players' },
          { id: 'tournaments', label: 'Tournaments' },
          { id: 'rankings', label: 'Rankings' },
          { id: 'stats', label: 'Stats' },
          ...(role === 'super_admin' ? [{ id: 'admin_panel', label: 'Admin Portal' }] : []),
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setCurrentView(item.id)}
            className={`px-3 py-1.5 rounded-lg shrink-0 transition-all ${
              currentView === item.id
                ? 'bg-emerald-600 text-white font-extrabold shadow-sm'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </header>
  );
};
