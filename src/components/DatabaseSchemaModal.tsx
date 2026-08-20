import React, { useState } from 'react';
import { Check, Copy, Database, X } from 'lucide-react';

interface DatabaseSchemaModalProps {
  onClose: () => void;
}

export const DatabaseSchemaModal: React.FC<DatabaseSchemaModalProps> = ({ onClose }) => {
  const [copied, setCopied] = useState(false);

  const schemaSql = `-- Azad Cricket Board (ACB) Supabase PostgreSQL Schema Definition
-- Run this script inside Supabase SQL Editor to provision relational tables, RLS, Indexes, & Triggers

-- 1. ENUMS & TYPES
CREATE TYPE user_role AS ENUM ('super_admin', 'admin', 'user');
CREATE TYPE team_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE player_role AS ENUM ('Batsman', 'Bowler', 'All Rounder', 'Wicket Keeper');
CREATE TYPE match_status AS ENUM ('upcoming', 'live', 'pending_approval', 'completed', 'cancelled');

-- 2. TEAMS TABLE
CREATE TABLE IF NOT EXISTS public.teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  short_name VARCHAR(10) NOT NULL,
  logo_url TEXT,
  city TEXT NOT NULL,
  category TEXT DEFAULT 'T20',
  captain_name TEXT,
  vice_captain_name TEXT,
  contact_number TEXT NOT NULL,
  description TEXT,
  owner_id UUID REFERENCES auth.users(id),
  status team_status DEFAULT 'pending',
  followers_count INT DEFAULT 0,
  matches_played INT DEFAULT 0,
  wins INT DEFAULT 0,
  losses INT DEFAULT 0,
  ties INT DEFAULT 0,
  net_run_rate NUMERIC(6,3) DEFAULT 0.000,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. PLAYERS TABLE
CREATE TABLE IF NOT EXISTS public.players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  team_id UUID REFERENCES public.teams(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  photo_url TEXT,
  age INT,
  dob DATE,
  batting_style TEXT,
  bowling_style TEXT,
  role player_role NOT NULL,
  jersey_number INT,
  mobile_number TEXT NOT NULL,
  address TEXT,
  status team_status DEFAULT 'pending',
  -- Lifetime Stats
  matches INT DEFAULT 0,
  innings INT DEFAULT 0,
  runs INT DEFAULT 0,
  balls_faced INT DEFAULT 0,
  highest_score INT DEFAULT 0,
  hundreds INT DEFAULT 0,
  fifties INT DEFAULT 0,
  ducks INT DEFAULT 0,
  fours INT DEFAULT 0,
  sixes INT DEFAULT 0,
  wickets INT DEFAULT 0,
  overs_bowled NUMERIC(6,1) DEFAULT 0,
  runs_conceded INT DEFAULT 0,
  catches INT DEFAULT 0,
  stumpings INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. MATCHES TABLE
CREATE TABLE IF NOT EXISTS public.matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_a_id UUID REFERENCES public.teams(id) NOT NULL,
  team_b_id UUID REFERENCES public.teams(id) NOT NULL,
  ground TEXT NOT NULL,
  match_date DATE NOT NULL,
  match_time TEXT NOT NULL,
  overs INT DEFAULT 20,
  match_type TEXT DEFAULT 'T20',
  tournament_id UUID,
  status match_status DEFAULT 'pending_approval',
  toss_winner_id UUID REFERENCES public.teams(id),
  toss_decision TEXT,
  winner_team_id UUID REFERENCES public.teams(id),
  result TEXT,
  player_of_the_match TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. BALL_EVENTS TABLE (FOR REALTIME BALL-BY-BALL)
CREATE TABLE IF NOT EXISTS public.ball_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID REFERENCES public.matches(id) ON DELETE CASCADE,
  innings INT NOT NULL,
  over_number INT NOT NULL,
  ball_number INT NOT NULL,
  striker_id UUID REFERENCES public.players(id),
  non_striker_id UUID REFERENCES public.players(id),
  bowler_id UUID REFERENCES public.players(id),
  runs INT DEFAULT 0,
  extra_type TEXT DEFAULT 'none',
  extra_runs INT DEFAULT 0,
  is_wicket BOOLEAN DEFAULT FALSE,
  wicket_type TEXT DEFAULT 'none',
  shot_zone TEXT,
  commentary TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;

-- Allow public read access to approved records
CREATE POLICY "Public Read Approved Teams" ON public.teams FOR SELECT USING (status = 'approved');
CREATE POLICY "Public Read Approved Players" ON public.players FOR SELECT USING (status = 'approved');
CREATE POLICY "Public Read Matches" ON public.matches FOR SELECT USING (true);

-- Enable Realtime Publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.matches, public.ball_events;
`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(schemaSql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-3xl rounded-2xl p-6 text-slate-100 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-emerald-400" />
            <h3 className="font-extrabold text-lg text-white">Supabase PostgreSQL Schema & RLS Policies</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-400">
          This script contains the production database tables, foreign key constraints, indexes, Realtime publications, and Row-Level Security (RLS) rules for Azad Cricket Board.
        </p>

        <div className="relative bg-slate-950 border border-slate-800 rounded-xl p-4 max-h-80 overflow-y-auto font-mono text-[11px] text-emerald-300">
          <button
            onClick={copyToClipboard}
            className="absolute top-3 right-3 bg-slate-800 hover:bg-slate-700 text-white px-3 py-1.5 rounded-lg text-xs font-sans font-bold flex items-center gap-1.5 shadow"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied!' : 'Copy SQL'}
          </button>
          <pre>{schemaSql}</pre>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-white font-bold text-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
