import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Initial default state
const DEFAULT_SUPER_ADMIN = {
  id: 'usr_super_arab',
  email: 'aarabmahar@gmail.com',
  name: 'Arab Ali (Super Admin)',
  role: 'super_admin',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
  phone: '03283241073',
  createdAt: '2026-01-01T00:00:00Z',
  isApproved: true,
  isVerified: true,
};

const DEFAULT_SETTINGS = {
  websiteName: 'Azad Cricket Board (ACB)',
  logoUrl: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=300&q=80',
  bannerUrl: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1200&q=80',
  theme: 'dark',
  contactEmail: 'aarabmahar@gmail.com',
  contactPhone: '03283241073',
  socialLinks: {
    facebook: 'https://facebook.com',
    twitter: 'https://twitter.com',
    instagram: 'https://instagram.com',
    youtube: 'https://youtube.com',
  },
};

interface ServerDatabase {
  users: any[];
  teams: any[];
  players: any[];
  matches: any[];
  tournaments: any[];
  announcements: any[];
  notifications: any[];
  transferRequests: any[];
  siteSettings: any;
}

function getInitialDB(): ServerDatabase {
  return {
    users: [DEFAULT_SUPER_ADMIN],
    teams: [],
    players: [],
    matches: [],
    tournaments: [],
    announcements: [],
    notifications: [],
    transferRequests: [],
    siteSettings: DEFAULT_SETTINGS,
  };
}

function readDB(): ServerDatabase {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      const init = getInitialDB();
      fs.writeFileSync(DB_FILE, JSON.stringify(init, null, 2), 'utf-8');
      return init;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const data = JSON.parse(raw);
    if (!data.users || !Array.isArray(data.users)) data.users = [DEFAULT_SUPER_ADMIN];
    if (!data.teams) data.teams = [];
    if (!data.players) data.players = [];
    if (!data.matches) data.matches = [];
    if (!data.tournaments) data.tournaments = [];
    if (!data.announcements) data.announcements = [];
    if (!data.notifications) data.notifications = [];
    if (!data.transferRequests) data.transferRequests = [];
    if (!data.siteSettings) data.siteSettings = DEFAULT_SETTINGS;

    // Ensure Super admin exists
    if (!data.users.some((u: any) => u.email.toLowerCase() === 'aarabmahar@gmail.com')) {
      data.users.unshift(DEFAULT_SUPER_ADMIN);
    }
    return data;
  } catch (err) {
    console.error('Error reading database file, returning default:', err);
    return getInitialDB();
  }
}

function writeDB(data: ServerDatabase): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing to database file:', err);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON and URL-encoded body parser
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // CORS middleware for safety
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    next();
  });

  // ==========================================
  // API ROUTES
  // ==========================================

  // Health check
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Get full shared state for client sync
  app.get('/api/state', (req: Request, res: Response) => {
    const db = readDB();
    res.json({
      success: true,
      data: db,
    });
  });

  // Auth: Sign Up
  app.post('/api/auth/signup', (req: Request, res: Response) => {
    const { email, password, name, role } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, error: 'Email is required' });
    }

    const db = readDB();
    const cleanEmail = email.trim().toLowerCase();
    const existingIndex = db.users.findIndex((u) => u.email.toLowerCase() === cleanEmail);

    const isSuper = cleanEmail === 'aarabmahar@gmail.com';
    const assignedRole = isSuper ? 'super_admin' : role || 'user';

    let userObj: any;
    if (existingIndex !== -1) {
      userObj = {
        ...db.users[existingIndex],
        name: name || db.users[existingIndex].name,
        role: isSuper ? 'super_admin' : db.users[existingIndex].role,
      };
      db.users[existingIndex] = userObj;
    } else {
      userObj = {
        id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        email: cleanEmail,
        name: name || cleanEmail.split('@')[0],
        role: assignedRole,
        phone: '',
        avatarUrl: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80`,
        createdAt: new Date().toISOString(),
        isApproved: true,
        isVerified: true,
      };
      db.users.push(userObj);

      // Create a notification for Super Admin
      db.notifications.unshift({
        id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
        title: 'New User Registered',
        message: `${userObj.name} (${cleanEmail}) has signed up on the portal as ${assignedRole}.`,
        type: 'user',
        read: false,
        createdAt: new Date().toISOString(),
      });
    }

    writeDB(db);
    res.json({ success: true, user: userObj });
  });

  // Auth: Login
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, password, role } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, error: 'Email is required' });
    }

    const db = readDB();
    const cleanEmail = email.trim().toLowerCase();
    let user = db.users.find((u) => u.email.toLowerCase() === cleanEmail);

    const isSuper = cleanEmail === 'aarabmahar@gmail.com';
    if (!user) {
      user = {
        id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        email: cleanEmail,
        name: cleanEmail.split('@')[0],
        role: isSuper ? 'super_admin' : role || 'user',
        createdAt: new Date().toISOString(),
        isApproved: true,
        isVerified: true,
      };
      db.users.push(user);
      writeDB(db);
    }

    res.json({ success: true, user });
  });

  // Admin creates User / Admin Account
  app.post('/api/auth/users', (req: Request, res: Response) => {
    const { email, name, role } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, error: 'Email is required' });
    }

    const db = readDB();
    const cleanEmail = email.trim().toLowerCase();
    const exists = db.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (exists) {
      return res.status(400).json({ success: false, error: 'User with this email already exists' });
    }

    const newUser = {
      id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      email: cleanEmail,
      name: name || cleanEmail.split('@')[0],
      role: role || 'user',
      createdAt: new Date().toISOString(),
      isApproved: true,
      isVerified: true,
    };
    db.users.push(newUser);
    writeDB(db);

    res.json({ success: true, user: newUser });
  });

  // Update user role
  app.put('/api/auth/users/:id/role', (req: Request, res: Response) => {
    const { id } = req.params;
    const { role } = req.body;

    const db = readDB();
    const userIndex = db.users.findIndex((u) => u.id === id);
    if (userIndex === -1) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    // Do not allow changing main Super Admin email role
    if (db.users[userIndex].email.toLowerCase() === 'aarabmahar@gmail.com') {
      db.users[userIndex].role = 'super_admin';
    } else {
      db.users[userIndex].role = role;
    }

    writeDB(db);
    res.json({ success: true, user: db.users[userIndex] });
  });

  // ==========================================
  // TEAMS
  // ==========================================
  app.post('/api/teams', (req: Request, res: Response) => {
    const db = readDB();
    const newTeam = {
      ...req.body,
      id: req.body.id || `team_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
      followersCount: 0,
      matchesPlayed: 0,
      wins: 0,
      losses: 0,
      ties: 0,
      netRunRate: 0,
    };

    db.teams.push(newTeam);

    // Notify Super Admin if pending
    if (newTeam.status === 'pending') {
      db.notifications.unshift({
        id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
        title: 'New Team Registration Request',
        message: `${newTeam.name} (${newTeam.city}) requested registration in ${newTeam.category} category.`,
        type: 'approval',
        read: false,
        createdAt: new Date().toISOString(),
      });
    }

    writeDB(db);
    res.json({ success: true, team: newTeam });
  });

  app.put('/api/teams/:id/approve', (req: Request, res: Response) => {
    const { id } = req.params;
    const { isApproved = true } = req.body;

    const db = readDB();
    const teamIndex = db.teams.findIndex((t) => t.id === id);
    if (teamIndex === -1) {
      return res.status(404).json({ success: false, error: 'Team not found' });
    }

    db.teams[teamIndex].status = isApproved ? 'approved' : 'rejected';

    db.notifications.unshift({
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
      title: isApproved ? 'Team Approved' : 'Team Registration Rejected',
      message: `Team "${db.teams[teamIndex].name}" has been ${isApproved ? 'approved and activated' : 'rejected'}.`,
      type: 'approval',
      read: false,
      createdAt: new Date().toISOString(),
    });

    writeDB(db);
    res.json({ success: true, team: db.teams[teamIndex] });
  });

  app.put('/api/teams/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const db = readDB();
    const teamIndex = db.teams.findIndex((t) => t.id === id);
    if (teamIndex === -1) {
      return res.status(404).json({ success: false, error: 'Team not found' });
    }

    db.teams[teamIndex] = { ...db.teams[teamIndex], ...req.body };
    writeDB(db);
    res.json({ success: true, team: db.teams[teamIndex] });
  });

  app.delete('/api/teams/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const db = readDB();
    db.teams = db.teams.filter((t) => t.id !== id);
    writeDB(db);
    res.json({ success: true });
  });

  // ==========================================
  // PLAYERS
  // ==========================================
  app.post('/api/players', (req: Request, res: Response) => {
    const db = readDB();
    const newPlayer = {
      ...req.body,
      id: req.body.id || `ply_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
      matches: 0,
      innings: 0,
      runs: 0,
      ballsFaced: 0,
      average: 0,
      strikeRate: 0,
      highestScore: 0,
      isHighestNotOut: false,
      hundreds: 0,
      fifties: 0,
      ducks: 0,
      fours: 0,
      sixes: 0,
      wickets: 0,
      oversBowled: 0,
      runsConceded: 0,
      bowlingAverage: 0,
      economy: 0,
      maidens: 0,
      bestBowlingRuns: 0,
      bestBowlingWickets: 0,
      catches: 0,
      stumpings: 0,
      runOuts: 0,
    };

    db.players.push(newPlayer);

    if (newPlayer.status === 'pending') {
      db.notifications.unshift({
        id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
        title: 'New Player Registration Request',
        message: `${newPlayer.name} (${newPlayer.role}) requested registration for ${newPlayer.teamName || 'Free Agent'}.`,
        type: 'approval',
        read: false,
        createdAt: new Date().toISOString(),
      });
    }

    writeDB(db);
    res.json({ success: true, player: newPlayer });
  });

  app.put('/api/players/:id/approve', (req: Request, res: Response) => {
    const { id } = req.params;
    const { isApproved = true } = req.body;

    const db = readDB();
    const playerIndex = db.players.findIndex((p) => p.id === id);
    if (playerIndex === -1) {
      return res.status(404).json({ success: false, error: 'Player not found' });
    }

    db.players[playerIndex].status = isApproved ? 'approved' : 'rejected';
    writeDB(db);
    res.json({ success: true, player: db.players[playerIndex] });
  });

  app.put('/api/players/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const db = readDB();
    const playerIndex = db.players.findIndex((p) => p.id === id);
    if (playerIndex === -1) {
      return res.status(404).json({ success: false, error: 'Player not found' });
    }

    db.players[playerIndex] = { ...db.players[playerIndex], ...req.body };
    writeDB(db);
    res.json({ success: true, player: db.players[playerIndex] });
  });

  app.delete('/api/players/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const db = readDB();
    db.players = db.players.filter((p) => p.id !== id);
    writeDB(db);
    res.json({ success: true });
  });

  // ==========================================
  // MATCHES
  // ==========================================
  app.post('/api/matches', (req: Request, res: Response) => {
    const db = readDB();
    const newMatch = {
      ...req.body,
      id: req.body.id || `mch_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
      currentInnings: 1,
      balls: [],
    };

    db.matches.push(newMatch);

    if (newMatch.status === 'pending_approval') {
      db.notifications.unshift({
        id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
        title: 'New Match Schedule Request',
        message: `${newMatch.teamAName} vs ${newMatch.teamBName} at ${newMatch.ground} requires approval.`,
        type: 'match',
        read: false,
        createdAt: new Date().toISOString(),
      });
    }

    writeDB(db);
    res.json({ success: true, match: newMatch });
  });

  app.put('/api/matches/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const db = readDB();
    const matchIndex = db.matches.findIndex((m) => m.id === id);
    if (matchIndex === -1) {
      return res.status(404).json({ success: false, error: 'Match not found' });
    }

    db.matches[matchIndex] = { ...db.matches[matchIndex], ...req.body };
    writeDB(db);
    res.json({ success: true, match: db.matches[matchIndex] });
  });

  app.put('/api/matches/:id/score', (req: Request, res: Response) => {
    const { id } = req.params;
    const db = readDB();
    const matchIndex = db.matches.findIndex((m) => m.id === id);
    if (matchIndex === -1) {
      return res.status(404).json({ success: false, error: 'Match not found' });
    }

    db.matches[matchIndex] = { ...db.matches[matchIndex], ...req.body };
    writeDB(db);
    res.json({ success: true, match: db.matches[matchIndex] });
  });

  app.put('/api/matches/:id/approve', (req: Request, res: Response) => {
    const { id } = req.params;
    const { isApproved = true } = req.body;

    const db = readDB();
    const matchIndex = db.matches.findIndex((m) => m.id === id);
    if (matchIndex === -1) {
      return res.status(404).json({ success: false, error: 'Match not found' });
    }

    db.matches[matchIndex].status = isApproved ? 'upcoming' : 'cancelled';
    writeDB(db);
    res.json({ success: true, match: db.matches[matchIndex] });
  });

  app.delete('/api/matches/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const db = readDB();
    db.matches = db.matches.filter((m) => m.id !== id);
    writeDB(db);
    res.json({ success: true });
  });

  // ==========================================
  // TOURNAMENTS
  // ==========================================
  app.post('/api/tournaments', (req: Request, res: Response) => {
    const db = readDB();
    const newTournament = {
      ...req.body,
      id: req.body.id || `trn_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    db.tournaments.push(newTournament);
    writeDB(db);
    res.json({ success: true, tournament: newTournament });
  });

  app.put('/api/tournaments/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const db = readDB();
    const index = db.tournaments.findIndex((t) => t.id === id);
    if (index === -1) {
      return res.status(404).json({ success: false, error: 'Tournament not found' });
    }
    db.tournaments[index] = { ...db.tournaments[index], ...req.body };
    writeDB(db);
    res.json({ success: true, tournament: db.tournaments[index] });
  });

  app.delete('/api/tournaments/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const db = readDB();
    db.tournaments = db.tournaments.filter((t) => t.id !== id);
    writeDB(db);
    res.json({ success: true });
  });

  // ==========================================
  // TRANSFERS
  // ==========================================
  app.post('/api/transfers', (req: Request, res: Response) => {
    const db = readDB();
    const newTransfer = {
      ...req.body,
      id: req.body.id || `trf_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      requestDate: new Date().toISOString(),
      status: 'pending',
    };

    db.transferRequests.push(newTransfer);

    db.notifications.unshift({
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
      title: 'New Player Transfer Request',
      message: `${newTransfer.playerName} transfer requested to ${newTransfer.toTeamName} by ${newTransfer.requestedByName}.`,
      type: 'approval',
      read: false,
      createdAt: new Date().toISOString(),
    });

    writeDB(db);
    res.json({ success: true, transfer: newTransfer });
  });

  app.put('/api/transfers/:id/approve', (req: Request, res: Response) => {
    const { id } = req.params;
    const { adminId = 'usr_super_arab', adminName = 'Super Admin' } = req.body;

    const db = readDB();
    const trIndex = db.transferRequests.findIndex((t) => t.id === id);
    if (trIndex === -1) {
      return res.status(404).json({ success: false, error: 'Transfer request not found' });
    }

    const tr = db.transferRequests[trIndex];
    tr.status = 'approved';
    tr.reviewDate = new Date().toISOString();
    tr.reviewedByAdminId = adminId;
    tr.reviewedByAdminName = adminName;

    // Move player's team in players list
    const playerIndex = db.players.findIndex((p) => p.id === tr.playerId);
    if (playerIndex !== -1) {
      db.players[playerIndex].teamId = tr.toTeamId;
      db.players[playerIndex].teamName = tr.toTeamName;
    }

    writeDB(db);
    res.json({ success: true, transfer: tr });
  });

  app.put('/api/transfers/:id/reject', (req: Request, res: Response) => {
    const { id } = req.params;
    const { rejectionReason, adminId = 'usr_super_arab', adminName = 'Super Admin' } = req.body;

    const db = readDB();
    const trIndex = db.transferRequests.findIndex((t) => t.id === id);
    if (trIndex === -1) {
      return res.status(404).json({ success: false, error: 'Transfer request not found' });
    }

    const tr = db.transferRequests[trIndex];
    tr.status = 'rejected';
    tr.rejectionReason = rejectionReason || 'Rejected by ACB Official';
    tr.reviewDate = new Date().toISOString();
    tr.reviewedByAdminId = adminId;
    tr.reviewedByAdminName = adminName;

    writeDB(db);
    res.json({ success: true, transfer: tr });
  });

  app.delete('/api/transfers/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const db = readDB();
    db.transferRequests = db.transferRequests.filter((t) => t.id !== id);
    writeDB(db);
    res.json({ success: true });
  });

  // ==========================================
  // ANNOUNCEMENTS & NOTIFICATIONS
  // ==========================================
  app.post('/api/announcements', (req: Request, res: Response) => {
    const db = readDB();
    const newAnn = {
      ...req.body,
      id: req.body.id || `anc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    db.announcements.unshift(newAnn);
    writeDB(db);
    res.json({ success: true, announcement: newAnn });
  });

  app.delete('/api/announcements/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const db = readDB();
    db.announcements = db.announcements.filter((a) => a.id !== id);
    writeDB(db);
    res.json({ success: true });
  });

  app.post('/api/notifications/:id/read', (req: Request, res: Response) => {
    const { id } = req.params;
    const db = readDB();
    const notif = db.notifications.find((n) => n.id === id);
    if (notif) notif.read = true;
    writeDB(db);
    res.json({ success: true });
  });

  app.post('/api/notifications/clear', (req: Request, res: Response) => {
    const db = readDB();
    db.notifications = [];
    writeDB(db);
    res.json({ success: true });
  });

  // ==========================================
  // SETTINGS & RESET
  // ==========================================
  app.put('/api/settings', (req: Request, res: Response) => {
    const db = readDB();
    db.siteSettings = { ...db.siteSettings, ...req.body };
    writeDB(db);
    res.json({ success: true, siteSettings: db.siteSettings });
  });

  app.post('/api/reset-data', (req: Request, res: Response) => {
    const db = getInitialDB();
    writeDB(db);
    res.json({ success: true, message: 'All demo data cleared and database reset to fresh clean slate.' });
  });

  // ==========================================
  // VITE CLIENT MIDDLEWARE / STATIC ASSETS
  // ==========================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ACB Full-Stack Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
