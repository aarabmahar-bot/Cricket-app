import {
  Announcement,
  Match,
  NotificationItem,
  Player,
  SiteSettings,
  Team,
  Tournament,
  TransferRequest,
  UserProfile,
} from '../types';

export const INITIAL_USERS: UserProfile[] = [
  {
    id: 'usr_super_arab',
    email: 'aarabmahar@gmail.com',
    name: 'Arab Ali (Super Admin)',
    role: 'super_admin',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    phone: '03283241073',
    createdAt: '2026-01-01T00:00:00Z',
    isApproved: true,
    isVerified: true,
  },
];

export const INITIAL_TEAMS: Team[] = [];

export const INITIAL_PLAYERS: Player[] = [];

export const INITIAL_MATCHES: Match[] = [];

export const INITIAL_TOURNAMENTS: Tournament[] = [];

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [];

export const INITIAL_TRANSFERS: TransferRequest[] = [];

export const INITIAL_SETTINGS: SiteSettings = {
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
