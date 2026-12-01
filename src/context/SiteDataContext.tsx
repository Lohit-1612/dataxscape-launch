import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { setPersistentData, getPersistentData, compressImage } from '../utils/storage';
import { countdownSync, SyncPayload } from '../services/countdownSync';
import { TEAM_MEMBERS, TeamMember } from '../data/teamData';

export interface GalleryPhoto {
  id: string;
  url: string;
  title: string;
  description?: string;
}

export interface CountdownSettings {
  targetDate: string;
  isLive: boolean;
  isRunning: boolean; // Controls whether countdown is running or stopped
  hasStarted?: boolean; // Controls whether countdown has been triggered (empty if false)
  animateBirth?: boolean; // Triggers sequential dust condensation
  remainingSeconds?: number; // Exact paused seconds remaining
  targetEpoch?: number; // Authoritative target epoch ms when running
  staticDays: number;
  staticHours: number;
  staticMinutes: number;
  staticSeconds: number;
  headline: string;
  communityUrl?: string;
  registrationUrl?: string;
}

export function getAuthoritativeRemainingSeconds(
  countdown: CountdownSettings,
  serverTimeOffset: number = 0
): number {
  if (!countdown.isRunning) {
    if (typeof countdown.remainingSeconds === 'number') {
      return countdown.remainingSeconds;
    }
    return (
      (countdown.staticDays || 0) * 86400 +
      (countdown.staticHours || 0) * 3600 +
      (countdown.staticMinutes || 0) * 60 +
      (countdown.staticSeconds || 0)
    );
  }

  // When running, calculate from authoritative targetEpoch
  if (typeof countdown.targetEpoch === 'number' && countdown.targetEpoch > 0) {
    const currentServerTime = Date.now() + serverTimeOffset;
    return Math.max(0, Math.ceil((countdown.targetEpoch - currentServerTime) / 1000));
  }

  // Fallback to remainingSeconds or targetDate
  if (typeof countdown.remainingSeconds === 'number') {
    return countdown.remainingSeconds;
  }
  return 0;
}

export interface SponsorItem {
  id: string;
  title: string;
  artist?: string;
  year?: string;
  image: string;
  aspect?: number;
  frame?: 'black' | 'oak' | 'white';
  mat?: boolean;
  drop?: number;
  tag?: string;
  details?: string[];
}

export const DEFAULT_SPONSORS: SponsorItem[] = [
  {
    id: 'sp-google-cloud',
    title: 'Google Cloud',
    artist: 'Global Cloud & AI Ecosystem',
    year: 'Title Sponsor',
    image: '/images/sponsors/sp-google-cloud.svg',
    aspect: 0.8,
    frame: 'black',
    mat: true,
    drop: 0,
    tag: 'TITLE SPONSOR',
    details: [
      'Role: Title Sponsor & Cloud Infrastructure',
      'Offering: $10,000+ Vertex AI Credits & Cloud Sandbox Access',
      'Tracks: GenAI, Autonomous Agents & Big Data Systems',
      'Status: Verified Strategic Partner',
    ],
  },
  {
    id: 'sp-github',
    title: 'GitHub',
    artist: 'Global Developer Platform',
    year: 'Platform Partner',
    image: '/images/sponsors/sp-github.svg',
    aspect: 0.8,
    frame: 'black',
    mat: true,
    drop: 0.05,
    tag: 'DEV PLATFORM',
    details: [
      'Role: Official Developer Platform Partner',
      'Offering: GitHub Copilot Subscriptions & Codespaces',
      'Tracks: Open Source & Code Quality Excellence',
      'Status: Verified Strategic Partner',
    ],
  },
  {
    id: 'sp-vercel',
    title: 'Vercel',
    artist: 'Frontend Cloud & AI Deployment',
    year: 'Deployment Partner',
    image: '/images/sponsors/sp-vercel.svg',
    aspect: 0.8,
    frame: 'black',
    mat: true,
    drop: -0.05,
    tag: 'CLOUD DEPLOYMENT',
    details: [
      'Role: Official Cloud Deployment Partner',
      'Offering: Instant Edge Deployment & AI SDK Support',
      'Tracks: Modern Web Apps & Real-time Systems',
      'Status: Verified Strategic Partner',
    ],
  },
  {
    id: 'sp-postman',
    title: 'Postman',
    artist: 'API Platform for Developers',
    year: 'API Innovation Partner',
    image: '/images/sponsors/sp-postman.svg',
    aspect: 0.8,
    frame: 'black',
    mat: true,
    drop: 0.08,
    tag: 'API INNOVATION',
    details: [
      'Role: Official API Innovation Partner',
      'Offering: Postman Enterprise Workspaces & Testing Suite',
      'Tracks: Microservices & API Orchestration',
      'Status: Verified Strategic Partner',
    ],
  },
  {
    id: 'sp-supabase',
    title: 'Supabase',
    artist: 'Open Source Firebase Alternative',
    year: 'Database Partner',
    image: '/images/sponsors/sp-supabase.svg',
    aspect: 0.8,
    frame: 'black',
    mat: true,
    drop: -0.03,
    tag: 'DATA & STORAGE',
    details: [
      'Role: Official Data Infrastructure Partner',
      'Offering: Dedicated Managed Postgres & Vector Storage',
      'Tracks: High-Scale Databases & Realtime Sync',
      'Status: Verified Strategic Partner',
    ],
  },
  {
    id: 'sp-ds-club',
    title: 'Data Science Club',
    artist: 'Dept. of AI & DS, Panimalar',
    year: 'Organizing Host',
    image: '/images/sponsors/sp-ds-club.svg',
    aspect: 0.8,
    frame: 'oak',
    mat: true,
    drop: 0.04,
    tag: 'HOST & COMMUNITY',
    details: [
      'Role: Lead Organizing Community',
      'Institution: Panimalar Engineering College',
      'Mission: Advancing AI, Data Science & Student Innovation',
      'Edition: DataXscape 2.0 National Level Hackathon',
    ],
  },
];

export interface SponsorSettings {
  hudSponsorPrefix: string;
  hudSponsorName: string;
  titleSponsorName: string;
  sponsorLogoUrl?: string;
  sponsorTagline: string;
  items: SponsorItem[];
}

export interface SiteData {
  countdown: CountdownSettings;
  gallery: GalleryPhoto[];
  galleryIntervalSeconds: number; // Transition interval for 3D gallery coverflow (seconds)
  aboutPhotos: string[];
  aboutIntervalSeconds: number; // Transition interval for About section slideshow (seconds)
  sponsors: SponsorSettings;
  teamMembers?: TeamMember[];
  communityUrl?: string;
  registrationUrl?: string;
}

const DEFAULT_TARGET_DATE = '2027-01-21T09:00:00';
export const DEFAULT_REGISTRATION_URL = 'https://forms.gle/fXWMHcwCKGptb7UGA';

export function resolveRegistrationUrl(url?: string): string {
  const cleaned = (url || '').trim();
  if (!cleaned || /^https?:\/\/forms\.google\.com\/?$/i.test(cleaned)) {
    return DEFAULT_REGISTRATION_URL;
  }
  return cleaned;
}
const DEFAULT_TARGET_EPOCH = new Date(DEFAULT_TARGET_DATE).getTime();
const DEFAULT_REMAIN_SECS = Math.max(0, Math.ceil((DEFAULT_TARGET_EPOCH - Date.now()) / 1000));
const DEFAULT_DAYS = Math.floor(DEFAULT_REMAIN_SECS / 86400);
const DEFAULT_HOURS = Math.floor((DEFAULT_REMAIN_SECS % 86400) / 3600);
const DEFAULT_MINUTES = Math.floor((DEFAULT_REMAIN_SECS % 3600) / 60);
const DEFAULT_SECONDS = DEFAULT_REMAIN_SECS % 60;

export const INITIAL_SITE_DATA: SiteData = {
  countdown: {
    targetDate: DEFAULT_TARGET_DATE,
    targetEpoch: DEFAULT_TARGET_EPOCH,
    isLive: true,
    isRunning: true,
    hasStarted: true,
    remainingSeconds: DEFAULT_REMAIN_SECS,
    staticDays: DEFAULT_DAYS,
    staticHours: DEFAULT_HOURS,
    staticMinutes: DEFAULT_MINUTES,
    staticSeconds: DEFAULT_SECONDS,
    headline: 'COUNTDOWN',
    communityUrl: 'https://chat.whatsapp.com/',
    registrationUrl: DEFAULT_REGISTRATION_URL,
  },
  gallery: [
    { id: 'g-1', url: '/images/gallery/gallery1.jpg', title: 'Data Science Lab Workshop' },
    { id: 'g-2', url: '/images/gallery/gallery2.jpg', title: 'Ideation & Prototyping' },
    { id: 'g-3', url: '/images/gallery/gallery3.jpg', title: 'Hardware & IoT Testing' },
    { id: 'g-4', url: '/images/gallery/gallery4.jpg', title: 'Mentor Technical Reviews' },
    { id: 'g-5', url: '/images/gallery/gallery5.jpg', title: 'Grand Finale Showcase' },
  ],
  galleryIntervalSeconds: 4,
  aboutPhotos: ['/images/about-team.jpg'],
  aboutIntervalSeconds: 3.5,
  sponsors: {
    hudSponsorPrefix: '',
    hudSponsorName: '',
    titleSponsorName: '',
    sponsorLogoUrl: '',
    sponsorTagline: '',
    items: DEFAULT_SPONSORS,
  },
  teamMembers: TEAM_MEMBERS,
  communityUrl: 'https://chat.whatsapp.com/',
  registrationUrl: DEFAULT_REGISTRATION_URL,
};

interface SiteContextType {
  siteData: SiteData;
  updateCountdown: (newCountdown: Partial<CountdownSettings>) => void;
  startCountdown: () => Promise<void>;
  stopCountdown: (currentSecondsRemaining?: number) => Promise<void>;
  rearmCountdown: () => Promise<void>;
  clearBirthAnimation: () => void;
  addGalleryPhoto: (photo: Omit<GalleryPhoto, 'id'>) => void;
  uploadPhotoFile: (file: File, title: string) => Promise<void>;
  uploadMultipleGalleryPhotos: (files: FileList | File[]) => Promise<number>;
  removeGalleryPhoto: (id: string) => void;
  reorderGalleryPhotos: (newGallery: GalleryPhoto[]) => void;
  updateGalleryInterval: (seconds: number) => void;
  uploadMultipleAboutPhotos: (files: FileList | File[]) => Promise<number>;
  removeAboutPhoto: (index: number) => void;
  updateAboutInterval: (seconds: number) => void;
  updateSponsors: (newSponsors: Partial<SponsorSettings>) => void;
  addSponsorItem: (sponsor: Omit<SponsorItem, 'id'>) => Promise<void>;
  updateSponsorItem: (id: string, updated: Partial<SponsorItem>) => void;
  removeSponsorItem: (id: string) => void;
  reorderSponsorItems: (newItems: SponsorItem[]) => void;
  uploadSponsorLogoFile: (file: File) => Promise<string>;
  resetSponsorsToDefault: () => void;
  addTeamMember: (member: Omit<TeamMember, 'id'>) => void;
  updateTeamMember: (id: string, updated: Partial<TeamMember>) => void;
  removeTeamMember: (id: string) => void;
  reorderTeamMembers: (newMembers: TeamMember[]) => void;
  uploadTeamPhotoFile: (file: File) => Promise<string>;
  resetTeamToDefault: () => void;
  restoreVideoDefaults: () => Promise<void>;
}

const SiteDataContext = createContext<SiteContextType | null>(null);

export const SiteDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [siteData, setSiteData] = useState<SiteData>(() => {
    try {
      const saved = localStorage.getItem('dataxscape_2k26_state');
      let customDate = '';
      try {
        customDate = localStorage.getItem('dataxscape_custom_target_date') || '';
      } catch {}

      if (saved || customDate) {
        const parsed = saved ? JSON.parse(saved) : {};
        const cd = parsed.countdown || {};
        const activeTargetDate = customDate || cd.targetDate || DEFAULT_TARGET_DATE;
        const targetEpoch = cd.targetEpoch || new Date(activeTargetDate).getTime();
        const remSecs = Math.max(0, Math.ceil((targetEpoch - Date.now()) / 1000));
        const d = Math.floor(remSecs / 86400);
        const h = Math.floor((remSecs % 86400) / 3600);
        const m = Math.floor((remSecs % 3600) / 60);
        const s = remSecs % 60;

        const sp = parsed.sponsors || {};
        const sponsorItems = Array.isArray(sp.items) ? sp.items : DEFAULT_SPONSORS;

        return {
          ...INITIAL_SITE_DATA,
          ...parsed,
          sponsors: {
            ...INITIAL_SITE_DATA.sponsors,
            ...sp,
            items: sponsorItems,
          },
          countdown: {
            ...INITIAL_SITE_DATA.countdown,
            ...cd,
            registrationUrl: resolveRegistrationUrl(cd.registrationUrl ?? parsed.registrationUrl),
            targetDate: activeTargetDate,
            targetEpoch,
            hasStarted: true,
            isRunning: true,
            animateBirth: false, // NEVER re-trigger birth animation on browser refresh
            remainingSeconds: remSecs,
            staticDays: d,
            staticHours: h,
            staticMinutes: m,
            staticSeconds: s,
          },
        };
      }
    } catch (e) {
      console.warn('Initial localStorage read fallback:', e);
    }
    return INITIAL_SITE_DATA;
  });

  const isInitialMount = useRef(true);

  // 1. On mount: Fetch persistent site-data.json from server and IndexedDB
  useEffect(() => {
    let isCancelled = false;

    async function loadData() {
      // Step A: First fetch authoritative live countdown status from server
      try {
        const statusRes = await fetch('/api/countdown/status');
        if (statusRes.ok) {
          const status = await statusRes.json();
          if (status && !isCancelled) {
            setSiteData((prev) => {
              const isRunning = typeof status.isRunning === 'boolean' ? status.isRunning : prev.countdown.isRunning;
              const hasStarted = typeof status.hasStarted === 'boolean' ? status.hasStarted : prev.countdown.hasStarted;
              const remainingSeconds = typeof status.remainingSeconds === 'number' ? status.remainingSeconds : prev.countdown.remainingSeconds;
              return {
                ...prev,
                countdown: {
                  ...prev.countdown,
                  isRunning,
                  hasStarted,
                  animateBirth: false, // Never re-trigger birth on refresh
                  remainingSeconds,
                  targetEpoch: status.targetEpoch,
                },
              };
            });
          }
        }
      } catch (e) {
        console.warn('Countdown status fetch note:', e);
      }

      // Step B: Fetch site data from MongoDB Atlas API first, falling back to /site-data.json
      try {
        let res = await fetch('/api/site-data?t=' + Date.now());
        if (!res.ok) {
          res = await fetch('/site-data.json?t=' + Date.now());
        }
        if (res.ok) {
          const serverData = await res.json();
          if (serverData && !isCancelled) {
            setSiteData((prev) => {
              const sp = serverData.sponsors || {};
              const sponsorItems = Array.isArray(sp.items)
                ? sp.items
                : Array.isArray(prev.sponsors.items)
                ? prev.sponsors.items
                : DEFAULT_SPONSORS;

              let customTarget = '';
              try {
                customTarget = localStorage.getItem('dataxscape_custom_target_date') || '';
              } catch {}

              const activeTargetDate = customTarget || prev.countdown.targetDate || serverData.countdown?.targetDate || DEFAULT_TARGET_DATE;
              const targetEpoch = new Date(activeTargetDate).getTime();
              const remSecs = Math.max(0, Math.ceil((targetEpoch - Date.now()) / 1000));
              const d = Math.floor(remSecs / 86400);
              const h = Math.floor((remSecs % 86400) / 3600);
              const m = Math.floor((remSecs % 3600) / 60);
              const s = remSecs % 60;

              const teamMembers =
                Array.isArray(serverData.teamMembers) && serverData.teamMembers.length > 0
                  ? serverData.teamMembers
                  : prev.teamMembers;

              return {
                ...prev,
                ...serverData,
                teamMembers,
                sponsors: {
                  ...prev.sponsors,
                  ...sp,
                  items: sponsorItems,
                },
                countdown: {
                  ...prev.countdown,
                  headline: serverData.countdown?.headline ?? prev.countdown.headline,
                  targetDate: activeTargetDate,
                  targetEpoch,
                  isRunning: true,
                  hasStarted: true,
                  remainingSeconds: remSecs,
                  staticDays: d,
                  staticHours: h,
                  staticMinutes: m,
                  staticSeconds: s,
                  communityUrl: serverData.countdown?.communityUrl ?? serverData.communityUrl ?? prev.countdown.communityUrl,
                  registrationUrl: resolveRegistrationUrl(serverData.countdown?.registrationUrl ?? serverData.registrationUrl ?? prev.countdown.registrationUrl),
                },
                communityUrl: serverData.communityUrl ?? serverData.countdown?.communityUrl ?? prev.communityUrl,
                registrationUrl: resolveRegistrationUrl(serverData.registrationUrl ?? serverData.countdown?.registrationUrl ?? prev.registrationUrl),
              };
            });
            await setPersistentData('siteData', serverData);
            return;
          }
        }
      } catch (e) {
        console.warn('Could not fetch /site-data.json:', e);
      }

      // Step C: Try loading from IndexedDB
      try {
        const idbData = await getPersistentData<SiteData>('siteData');
        if (idbData && !isCancelled) {
          setSiteData((prev) => ({
            ...prev,
            gallery: idbData.gallery || prev.gallery,
            aboutPhotos: idbData.aboutPhotos || prev.aboutPhotos,
            sponsors: idbData.sponsors || prev.sponsors,
            teamMembers:
              Array.isArray(idbData.teamMembers) && idbData.teamMembers.length > 0
                ? idbData.teamMembers
                : prev.teamMembers,
          }));
        }
      } catch (e) {
        console.warn('IndexedDB read error:', e);
      }
    }

    loadData();

    // Step D: Cloud Real-time MQTT synchronization (ultra-fast, cross-device, works on Vercel)
    const unsubscribeSync = countdownSync.subscribe((payload: SyncPayload) => {
      console.log('[SiteDataContext] Real-time cloud sync received:', payload);
      setSiteData((prev) => {
        const isRunning = payload.isRunning;
        const hasStarted = payload.hasStarted;
        const targetDate = payload.targetDate ?? prev.countdown.targetDate;
        const targetEpoch = payload.targetEpoch ?? (targetDate ? new Date(targetDate).getTime() : prev.countdown.targetEpoch);

        // Animate birth only if action is START and triggered recently (<15 seconds ago)
        const isRecent = Boolean(payload.sentAt && Math.abs(Date.now() - payload.sentAt) < 15000);
        const animateBirth = payload.type === 'START' && isRecent;

        let remSecs: number = typeof payload.remainingSeconds === 'number'
          ? payload.remainingSeconds
          : (prev.countdown.remainingSeconds ?? 0);

        if (isRunning && targetEpoch) {
          remSecs = Math.max(0, Math.ceil((targetEpoch - Date.now()) / 1000));
        }

        const d = Math.floor(remSecs / 86400);
        const h = Math.floor((remSecs % 86400) / 3600);
        const m = Math.floor((remSecs % 3600) / 60);
        const s = remSecs % 60;

        if (
          prev.countdown.isRunning === isRunning &&
          prev.countdown.hasStarted === hasStarted &&
          !animateBirth &&
          prev.countdown.targetEpoch === targetEpoch &&
          prev.countdown.targetDate === targetDate &&
          Math.abs((prev.countdown.remainingSeconds || 0) - (remSecs || 0)) <= 1
        ) {
          return prev;
        }

        return {
          ...prev,
          countdown: {
            ...prev.countdown,
            isRunning,
            hasStarted,
            animateBirth: animateBirth ? true : (prev.countdown.animateBirth && isRunning),
            remainingSeconds: remSecs,
            targetEpoch,
            targetDate,
            staticDays: d,
            staticHours: h,
            staticMinutes: m,
            staticSeconds: s,
          },
        };
      });
    });

    // Step E: Same-device BroadcastChannel for zero-latency multi-tab sync
    let bc: BroadcastChannel | null = null;
    try {
      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        bc = new BroadcastChannel('dataxscape_countdown_sync');
        bc.onmessage = (event) => {
          const payload = event.data as SyncPayload;
          if (payload) {
            setSiteData((prev) => {
              const isRunning = payload.isRunning;
              const hasStarted = payload.hasStarted;
              const targetDate = payload.targetDate ?? prev.countdown.targetDate;
              const targetEpoch = payload.targetEpoch ?? (targetDate ? new Date(targetDate).getTime() : prev.countdown.targetEpoch);
              const isRecent = Boolean(payload.sentAt && Math.abs(Date.now() - payload.sentAt) < 15000);
              const animateBirth = payload.type === 'START' && isRecent;

              let remSecs: number = typeof payload.remainingSeconds === 'number'
                ? payload.remainingSeconds
                : (prev.countdown.remainingSeconds ?? 0);

              if (isRunning && targetEpoch) {
                remSecs = Math.max(0, Math.ceil((targetEpoch - Date.now()) / 1000));
              }

              const d = Math.floor(remSecs / 86400);
              const h = Math.floor((remSecs % 86400) / 3600);
              const m = Math.floor((remSecs % 3600) / 60);
              const s = remSecs % 60;

              return {
                ...prev,
                countdown: {
                  ...prev.countdown,
                  isRunning,
                  hasStarted,
                  animateBirth: animateBirth ? true : (prev.countdown.animateBirth && isRunning),
                  remainingSeconds: remSecs,
                  targetEpoch,
                  targetDate,
                  staticDays: d,
                  staticHours: h,
                  staticMinutes: m,
                  staticSeconds: s,
                },
              };
            });
          }
        };
      }
    } catch {}

    // Step F: Set up SSE listener for local dev server
    let evtSource: EventSource | null = null;
    try {
      evtSource = new EventSource('/api/countdown/events');
      evtSource.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload && (typeof payload.isRunning === 'boolean' || typeof payload.hasStarted === 'boolean')) {
            setSiteData((prev) => {
              const newRemaining = typeof payload.remainingSeconds === 'number'
                ? payload.remainingSeconds
                : prev.countdown.remainingSeconds;

              const isRunning = typeof payload.isRunning === 'boolean' ? payload.isRunning : prev.countdown.isRunning;
              const hasStarted = typeof payload.hasStarted === 'boolean'
                ? payload.hasStarted
                : (isRunning ? true : Boolean(prev.countdown.hasStarted));
              
              const animateBirth = payload.type === 'START';

              if (
                prev.countdown.isRunning === isRunning &&
                prev.countdown.hasStarted === hasStarted &&
                !animateBirth &&
                Math.abs((prev.countdown.remainingSeconds || 0) - (newRemaining || 0)) <= 1 &&
                prev.countdown.targetEpoch === payload.targetEpoch
              ) {
                return prev;
              }
              return {
                ...prev,
                countdown: {
                  ...prev.countdown,
                  isRunning,
                  hasStarted,
                  animateBirth,
                  remainingSeconds: newRemaining,
                  targetEpoch: payload.targetEpoch,
                  ...(payload.targetDate ? { targetDate: payload.targetDate } : {}),
                },
              };
            });
          }
        } catch (err) {
          console.warn('SSE payload parse note:', err);
        }
      };
    } catch (err) {
      console.warn('EventSource connection note:', err);
    }

    // Step G: Polling fallback every 2s
    const pollInterval = setInterval(async () => {
      try {
        const res = await fetch('/api/countdown/status');
        if (res.ok) {
          const contentType = res.headers.get('content-type') || '';
          if (!contentType.includes('application/json')) return;
          const status = await res.json();
          if (typeof status.isRunning === 'boolean' || typeof status.hasStarted === 'boolean') {
            setSiteData((prev) => {
              const isRunning = typeof status.isRunning === 'boolean' ? status.isRunning : prev.countdown.isRunning;
              const hasStarted = typeof status.hasStarted === 'boolean'
                ? status.hasStarted
                : (isRunning ? true : Boolean(prev.countdown.hasStarted));

              if (
                prev.countdown.isRunning === isRunning &&
                prev.countdown.hasStarted === hasStarted &&
                !prev.countdown.animateBirth
              ) {
                if (isRunning) {
                  if (status.targetEpoch && prev.countdown.targetEpoch !== status.targetEpoch) {
                    return {
                      ...prev,
                      countdown: { ...prev.countdown, targetEpoch: status.targetEpoch },
                    };
                  }
                  return prev;
                }
                const newRemaining = typeof status.remainingSeconds === 'number'
                  ? status.remainingSeconds
                  : prev.countdown.remainingSeconds;
                if (
                  typeof prev.countdown.remainingSeconds === 'number' &&
                  typeof newRemaining === 'number' &&
                  Math.abs(prev.countdown.remainingSeconds - newRemaining) < 1
                ) {
                  return prev;
                }
              }

              const newRemaining = typeof status.remainingSeconds === 'number'
                ? status.remainingSeconds
                : prev.countdown.remainingSeconds;

              return {
                ...prev,
                countdown: {
                  ...prev.countdown,
                  isRunning,
                  hasStarted,
                  remainingSeconds: newRemaining,
                  targetEpoch: status.targetEpoch,
                },
              };
            });
          }
        }
      } catch {}
    }, 5000);

    return () => {
      isCancelled = true;
      unsubscribeSync();
      bc?.close();
      evtSource?.close();
      clearInterval(pollInterval);
    };
  }, []);

  // 2. Local persistence (IndexedDB + localStorage) on state change
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    // Persist to IndexedDB
    setPersistentData('siteData', siteData);

    // Persist to LocalStorage safely
    try {
      localStorage.setItem('dataxscape_2k26_state', JSON.stringify(siteData));
    } catch (e) {
      console.warn('LocalStorage save note:', e);
    }
  }, [siteData]);

  // Explicit helper to save content changes to disk without triggering loops
  const persistToServer = (updatedData: SiteData) => {
    fetch('/api/save-site-data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedData),
    }).catch((err) => {
      console.warn('Server save background note:', err);
    });
  };

  const updateCountdown = (newCountdown: Partial<CountdownSettings>) => {
    setSiteData((prev) => {
      let targetDate = newCountdown.targetDate !== undefined ? newCountdown.targetDate : prev.countdown.targetDate;
      let isLive = newCountdown.isLive !== undefined ? newCountdown.isLive : prev.countdown.isLive;
      let isRunning = newCountdown.isRunning !== undefined ? newCountdown.isRunning : prev.countdown.isRunning;
      let hasStarted = newCountdown.hasStarted !== undefined ? newCountdown.hasStarted : prev.countdown.hasStarted;
      let targetEpoch = newCountdown.targetEpoch !== undefined ? newCountdown.targetEpoch : prev.countdown.targetEpoch;
      let remainingSeconds = newCountdown.remainingSeconds !== undefined ? newCountdown.remainingSeconds : prev.countdown.remainingSeconds;
      let staticDays = newCountdown.staticDays !== undefined ? newCountdown.staticDays : prev.countdown.staticDays;
      let staticHours = newCountdown.staticHours !== undefined ? newCountdown.staticHours : prev.countdown.staticHours;
      let staticMinutes = newCountdown.staticMinutes !== undefined ? newCountdown.staticMinutes : prev.countdown.staticMinutes;
      let staticSeconds = newCountdown.staticSeconds !== undefined ? newCountdown.staticSeconds : prev.countdown.staticSeconds;

      // 1. If targetDate is modified (e.g. from datetime-local input), recalculate all remaining seconds, epoch, and static numbers!
      if (newCountdown.targetDate !== undefined && newCountdown.targetDate !== '') {
        const targetMs = new Date(newCountdown.targetDate).getTime();
        if (!isNaN(targetMs)) {
          const diffSecs = Math.max(0, Math.ceil((targetMs - Date.now()) / 1000));
          targetEpoch = targetMs;
          remainingSeconds = diffSecs;
          staticDays = Math.floor(diffSecs / 86400);
          staticHours = Math.floor((diffSecs % 86400) / 3600);
          staticMinutes = Math.floor((diffSecs % 3600) / 60);
          staticSeconds = diffSecs % 60;
          isRunning = true;
          hasStarted = true;
          try {
            localStorage.setItem('dataxscape_custom_target_date', newCountdown.targetDate);
          } catch {}
        }
      }
      // 2. If static numbers were directly changed (Days/Hours/Mins/Secs inputs in admin)
      else if (
        newCountdown.staticDays !== undefined ||
        newCountdown.staticHours !== undefined ||
        newCountdown.staticMinutes !== undefined ||
        newCountdown.staticSeconds !== undefined
      ) {
        const d = newCountdown.staticDays !== undefined ? newCountdown.staticDays : staticDays;
        const h = newCountdown.staticHours !== undefined ? newCountdown.staticHours : staticHours;
        const m = newCountdown.staticMinutes !== undefined ? newCountdown.staticMinutes : staticMinutes;
        const s = newCountdown.staticSeconds !== undefined ? newCountdown.staticSeconds : staticSeconds;
        const totalSecs = (d * 86400) + (h * 3600) + (m * 60) + s;
        remainingSeconds = totalSecs;
        targetEpoch = Date.now() + totalSecs * 1000;
        targetDate = new Date(targetEpoch).toISOString();
        staticDays = d;
        staticHours = h;
        staticMinutes = m;
        staticSeconds = s;
        isRunning = true;
        hasStarted = true;
        try {
          localStorage.setItem('dataxscape_custom_target_date', targetDate);
        } catch {}
      }

      const updatedCountdown: CountdownSettings = {
        ...prev.countdown,
        ...newCountdown,
        targetDate,
        isLive,
        isRunning,
        hasStarted,
        targetEpoch,
        remainingSeconds,
        staticDays,
        staticHours,
        staticMinutes,
        staticSeconds,
      };

      const updated = {
        ...prev,
        countdown: updatedCountdown,
      };

      // Broadcast changes across cloud MQTT so mobile remotes and stage displays update instantly
      const syncPayload: SyncPayload = {
        type: isRunning ? 'START' : 'STOP',
        hasStarted: Boolean(hasStarted),
        isRunning: Boolean(isRunning),
        remainingSeconds,
        targetEpoch,
        targetDate,
        sentAt: Date.now(),
      };

      countdownSync.publish(syncPayload);

      try {
        if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
          const bc = new BroadcastChannel('dataxscape_countdown_sync');
          bc.postMessage(syncPayload);
          bc.close();
        }
      } catch {}

      persistToServer(updated);
      return updated;
    });
  };

  // Remote trigger: Start countdown
  const startCountdown = async () => {
    let startFrom = siteData.countdown.remainingSeconds;
    if (siteData.countdown.targetDate) {
      const targetMs = new Date(siteData.countdown.targetDate).getTime();
      if (!isNaN(targetMs) && targetMs > Date.now()) {
        startFrom = Math.max(0, Math.ceil((targetMs - Date.now()) / 1000));
      }
    }
    if (typeof startFrom !== 'number' || startFrom <= 0) {
      startFrom =
        (siteData.countdown.staticDays || 0) * 86400 +
        (siteData.countdown.staticHours || 0) * 3600 +
        (siteData.countdown.staticMinutes || 0) * 60 +
        (siteData.countdown.staticSeconds || 0);
    }
    if (startFrom <= 0) {
      startFrom = 53 * 86400;
    }
    const targetEpoch = Date.now() + startFrom * 1000;

    // 1. Local state update
    setSiteData((prev) => ({
      ...prev,
      countdown: {
        ...prev.countdown,
        isRunning: true,
        hasStarted: true,
        animateBirth: true,
        remainingSeconds: startFrom,
        targetEpoch,
      },
    }));

    const payload: SyncPayload = {
      type: 'START',
      hasStarted: true,
      isRunning: true,
      animateBirth: true,
      remainingSeconds: startFrom,
      targetEpoch,
      targetDate: siteData.countdown.targetDate,
      sentAt: Date.now(),
    };

    // 2. Publish to cloud MQTT sync
    countdownSync.publish(payload);

    // 3. Local BroadcastChannel
    try {
      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        const bc = new BroadcastChannel('dataxscape_countdown_sync');
        bc.postMessage(payload);
        bc.close();
      }
    } catch {}

    // 4. Local dev API
    try {
      const res = await fetch('/api/countdown/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ remainingSeconds: startFrom, targetEpoch, targetDate: siteData.countdown.targetDate }),
      });
      if (res.ok) {
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = await res.json();
          if (typeof data.remainingSeconds === 'number') {
            setSiteData((prev) => ({
              ...prev,
              countdown: {
                ...prev.countdown,
                isRunning: true,
                hasStarted: true,
                animateBirth: true,
                remainingSeconds: data.remainingSeconds,
                targetEpoch: data.targetEpoch || targetEpoch,
              },
            }));
          }
        }
      }
    } catch (e) {
      console.warn('Network note on startCountdown:', e);
    }
  };

  const clearBirthAnimation = () => {
    setSiteData((prev) => {
      if (!prev.countdown.animateBirth) return prev;
      return {
        ...prev,
        countdown: {
          ...prev.countdown,
          animateBirth: false,
        },
      };
    });
  };

  // Remote trigger: Stop/Pause countdown
  const stopCountdown = async (currentSecondsRemaining?: number) => {
    let remainingSecs = typeof currentSecondsRemaining === 'number'
      ? currentSecondsRemaining
      : siteData.countdown.remainingSeconds;

    if (typeof remainingSecs !== 'number' || remainingSecs <= 0) {
      if (siteData.countdown.targetEpoch) {
        remainingSecs = Math.max(0, Math.ceil((siteData.countdown.targetEpoch - Date.now()) / 1000));
      } else if (siteData.countdown.targetDate) {
        const targetMs = new Date(siteData.countdown.targetDate).getTime();
        if (!isNaN(targetMs)) {
          remainingSecs = Math.max(0, Math.ceil((targetMs - Date.now()) / 1000));
        }
      }
    }

    if (typeof remainingSecs !== 'number' || remainingSecs <= 0) {
      remainingSecs =
        (siteData.countdown.staticDays || 0) * 86400 +
        (siteData.countdown.staticHours || 0) * 3600 +
        (siteData.countdown.staticMinutes || 0) * 60 +
        (siteData.countdown.staticSeconds || 0);
    }

    const d = Math.floor(remainingSecs / 86400);
    const h = Math.floor((remainingSecs % 86400) / 3600);
    const m = Math.floor((remainingSecs % 3600) / 60);
    const s = remainingSecs % 60;

    // 1. Local state update
    setSiteData((prev) => ({
      ...prev,
      countdown: {
        ...prev.countdown,
        isRunning: false,
        hasStarted: true, // Keep it visible in paused state!
        animateBirth: false,
        remainingSeconds: remainingSecs,
        targetEpoch: undefined,
        staticDays: d,
        staticHours: h,
        staticMinutes: m,
        staticSeconds: s,
      },
    }));

    const payload: SyncPayload = {
      type: 'STOP',
      hasStarted: true,
      isRunning: false,
      animateBirth: false,
      remainingSeconds: remainingSecs,
      targetDate: siteData.countdown.targetDate,
      sentAt: Date.now(),
    };

    // 2. Publish to cloud MQTT sync
    countdownSync.publish(payload);

    // 3. Local BroadcastChannel
    try {
      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        const bc = new BroadcastChannel('dataxscape_countdown_sync');
        bc.postMessage(payload);
        bc.close();
      }
    } catch {}

    // 4. Local dev API
    try {
      const res = await fetch('/api/countdown/stop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ remainingSeconds: remainingSecs }),
      });
      if (res.ok) {
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = await res.json();
          if (typeof data.remainingSeconds === 'number') {
            setSiteData((prev) => ({
              ...prev,
              countdown: {
                ...prev.countdown,
                isRunning: false,
                hasStarted: true,
                animateBirth: false,
                remainingSeconds: data.remainingSeconds,
                targetEpoch: undefined,
              },
            }));
          }
        }
      }
    } catch (e) {
      console.warn('Network note on stopCountdown:', e);
    }
  };

  // Re-arm stage countdown (Admin: sets hasStarted=false, making screen empty again)
  const rearmCountdown = async () => {
    // 1. Local state update
    setSiteData((prev) => ({
      ...prev,
      countdown: {
        ...prev.countdown,
        isRunning: false,
        hasStarted: false,
        animateBirth: false,
        targetEpoch: undefined,
      },
    }));

    const payload: SyncPayload = {
      type: 'REARM',
      hasStarted: false,
      isRunning: false,
      animateBirth: false,
      sentAt: Date.now(),
    };

    // 2. Publish to cloud MQTT sync
    countdownSync.publish(payload);

    // 3. Local BroadcastChannel
    try {
      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        const bc = new BroadcastChannel('dataxscape_countdown_sync');
        bc.postMessage(payload);
        bc.close();
      }
    } catch {}

    // 4. Local dev API
    try {
      await fetch('/api/countdown/rearm', { method: 'POST' });
    } catch (e) {
      console.warn('Network note on rearmCountdown:', e);
    }
  };

  const addGalleryPhoto = (photo: Omit<GalleryPhoto, 'id'>) => {
    const newEntry: GalleryPhoto = { ...photo, id: `g-${Date.now()}` };
    setSiteData((prev) => {
      const updated = {
        ...prev,
        gallery: [...prev.gallery, newEntry],
      };
      persistToServer(updated);
      return updated;
    });
  };

  // Shared image compression + Cloudinary upload helper with local DataURL fallback
  const uploadCompressedPhoto = async (
    file: File,
    folder?: 'about' | 'gallery'
  ): Promise<string> => {
    const compressedDataUrl = await compressImage(file, 1400, 900, 0.88);
    try {
      const res = await fetch('/api/upload-photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dataUrl: compressedDataUrl,
          filename: file.name,
          ...(folder ? { folder } : {}),
        }),
      });

      if (res.ok) {
        const result = await res.json();
        if (result.url) {
          return result.url;
        }
      }
    } catch (err) {
      console.warn('Server upload error, falling back to local persistent store:', err);
    }

    return compressedDataUrl;
  };

  // Upload an image file, save to disk, and add to gallery
  const uploadPhotoFile = async (file: File, title: string) => {
    const url = await uploadCompressedPhoto(file);
    addGalleryPhoto({ title, url });
  };

  // Upload multiple photos for the 3D Gallery at once without needing titles
  const uploadMultipleGalleryPhotos = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const uploadedUrls: string[] = [];

    for (const file of fileArray) {
      try {
        const url = await uploadCompressedPhoto(file, 'gallery');
        uploadedUrls.push(url);
      } catch (err) {
        console.warn('Gallery multi-upload error for file:', file.name, err);
      }
    }

    if (uploadedUrls.length > 0) {
      const baseTs = Date.now();
      const newEntries: GalleryPhoto[] = uploadedUrls.map((url, idx) => ({
        id: `g-${baseTs}-${idx}`,
        title: '',
        url,
      }));
      setSiteData((prev) => {
        const updated = {
          ...prev,
          gallery: [...prev.gallery, ...newEntries],
        };
        persistToServer(updated);
        return updated;
      });
    }

    return uploadedUrls.length;
  };

  const removeGalleryPhoto = (id: string) => {
    setSiteData((prev) => {
      const updated = {
        ...prev,
        gallery: prev.gallery.filter((p) => p.id !== id),
      };
      persistToServer(updated);
      return updated;
    });
  };

  const reorderGalleryPhotos = (newGallery: GalleryPhoto[]) => {
    setSiteData((prev) => {
      const updated = {
        ...prev,
        gallery: newGallery,
      };
      persistToServer(updated);
      return updated;
    });
  };

  // Upload multiple photos for the About section slideshow without needing titles
  const uploadMultipleAboutPhotos = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const uploadedUrls: string[] = [];

    for (const file of fileArray) {
      try {
        const url = await uploadCompressedPhoto(file, 'about');
        uploadedUrls.push(url);
      } catch (err) {
        console.warn('Upload error for file:', file.name, err);
      }
    }

    if (uploadedUrls.length > 0) {
      setSiteData((prev) => {
        const updated = {
          ...prev,
          aboutPhotos: [...(prev.aboutPhotos || ['/images/about-team.jpg']), ...uploadedUrls],
        };
        persistToServer(updated);
        return updated;
      });
    }
    return uploadedUrls.length;
  };

  const removeAboutPhoto = (index: number) => {
    setSiteData((prev) => {
      const current = prev.aboutPhotos || ['/images/about-team.jpg'];
      const updatedList = current.filter((_, idx) => idx !== index);
      const updated = {
        ...prev,
        aboutPhotos: updatedList.length > 0 ? updatedList : ['/images/about-team.jpg'],
      };
      persistToServer(updated);
      return updated;
    });
  };

  const updateAboutInterval = (seconds: number) => {
    const val = Math.max(0.5, Math.min(60, Number(seconds) || 3.5));
    setSiteData((prev) => {
      const updated = {
        ...prev,
        aboutIntervalSeconds: val,
      };
      persistToServer(updated);
      return updated;
    });
  };

  const updateGalleryInterval = (seconds: number) => {
    const val = Math.max(0.5, Math.min(60, Number(seconds) || 4));
    setSiteData((prev) => {
      const updated = {
        ...prev,
        galleryIntervalSeconds: val,
      };
      persistToServer(updated);
      return updated;
    });
  };

  const updateSponsors = (newSponsors: Partial<SponsorSettings>) => {
    setSiteData((prev) => {
      const updated = {
        ...prev,
        sponsors: { ...prev.sponsors, ...newSponsors },
      };
      persistToServer(updated);
      return updated;
    });
  };

  const addSponsorItem = async (sponsor: Omit<SponsorItem, 'id'>) => {
    const newItem: SponsorItem = {
      ...sponsor,
      id: `sp-${Date.now()}`,
      aspect: sponsor.aspect ?? 0.8,
      frame: sponsor.frame ?? 'black',
      mat: sponsor.mat ?? true,
      drop: sponsor.drop ?? 0,
    };
    setSiteData((prev) => {
      const currentItems = Array.isArray(prev.sponsors.items) && prev.sponsors.items.length > 0
        ? prev.sponsors.items
        : DEFAULT_SPONSORS;
      const updated = {
        ...prev,
        sponsors: {
          ...prev.sponsors,
          items: [...currentItems, newItem],
        },
      };
      persistToServer(updated);
      return updated;
    });
  };

  const updateSponsorItem = (id: string, updatedFields: Partial<SponsorItem>) => {
    setSiteData((prev) => {
      const currentItems = Array.isArray(prev.sponsors.items)
        ? prev.sponsors.items
        : DEFAULT_SPONSORS;
      const updatedItems = currentItems.map((item) =>
        item.id === id ? { ...item, ...updatedFields } : item
      );
      const updated = {
        ...prev,
        sponsors: {
          ...prev.sponsors,
          items: updatedItems,
        },
      };
      persistToServer(updated);
      return updated;
    });
  };

  const removeSponsorItem = (id: string) => {
    setSiteData((prev) => {
      const currentItems = Array.isArray(prev.sponsors.items)
        ? prev.sponsors.items
        : DEFAULT_SPONSORS;
      const updatedItems = currentItems.filter((item) => item.id !== id);
      const updated = {
        ...prev,
        sponsors: {
          ...prev.sponsors,
          items: updatedItems,
        },
      };
      persistToServer(updated);
      return updated;
    });
  };

  const reorderSponsorItems = (newItems: SponsorItem[]) => {
    setSiteData((prev) => {
      const updated = {
        ...prev,
        sponsors: {
          ...prev.sponsors,
          items: newItems,
        },
      };
      persistToServer(updated);
      return updated;
    });
  };

  const uploadSponsorLogoFile = async (file: File): Promise<string> => {
    try {
      let dataUrl: string;
      if (file.type === 'image/svg+xml') {
        dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      } else {
        dataUrl = await compressImage(file, 800, 800, 0.9);
      }

      const res = await fetch('/api/upload-photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dataUrl,
          filename: file.name,
          folder: 'sponsors',
        }),
      });

      if (res.ok) {
        const result = await res.json();
        if (result.url) {
          return result.url;
        }
      }
      return dataUrl;
    } catch (err) {
      console.warn('Error uploading sponsor logo:', err);
      throw err;
    }
  };

  const resetSponsorsToDefault = () => {
    setSiteData((prev) => {
      const updated = {
        ...prev,
        sponsors: {
          ...prev.sponsors,
          items: DEFAULT_SPONSORS,
        },
      };
      persistToServer(updated);
      return updated;
    });
  };

  const withNormalizedOrder = (list: TeamMember[]): TeamMember[] =>
    list.map((m, idx) => ({ ...m, order: idx + 1 }));

  const addTeamMember = (member: Omit<TeamMember, 'id'>) => {
    const newMember: TeamMember = {
      ...member,
      id: `team-${Date.now()}`,
    };
    setSiteData((prev) => {
      const currentMembers =
        Array.isArray(prev.teamMembers) && prev.teamMembers.length > 0
          ? [...prev.teamMembers]
          : [...TEAM_MEMBERS];

      if (typeof member.order === 'number' && !Number.isNaN(member.order)) {
        const targetIdx = Math.max(0, Math.min(currentMembers.length, Math.round(member.order) - 1));
        currentMembers.splice(targetIdx, 0, newMember);
      } else {
        currentMembers.push(newMember);
      }

      const updated = {
        ...prev,
        teamMembers: withNormalizedOrder(currentMembers),
      };
      persistToServer(updated);
      return updated;
    });
  };

  const updateTeamMember = (id: string, updatedFields: Partial<TeamMember>) => {
    setSiteData((prev) => {
      const currentMembers =
        Array.isArray(prev.teamMembers) && prev.teamMembers.length > 0
          ? prev.teamMembers
          : TEAM_MEMBERS;
      let nextMembers = currentMembers.map((m) =>
        m.id === id ? { ...m, ...updatedFields } : m
      );

      if (typeof updatedFields.order === 'number' && !Number.isNaN(updatedFields.order)) {
        const currentIdx = nextMembers.findIndex((m) => m.id === id);
        if (currentIdx !== -1) {
          const [moved] = nextMembers.splice(currentIdx, 1);
          const targetIdx = Math.max(0, Math.min(nextMembers.length, Math.round(updatedFields.order) - 1));
          nextMembers.splice(targetIdx, 0, moved);
        }
      }

      const updated = {
        ...prev,
        teamMembers: withNormalizedOrder(nextMembers),
      };
      persistToServer(updated);
      return updated;
    });
  };

  const removeTeamMember = (id: string) => {
    setSiteData((prev) => {
      const currentMembers =
        Array.isArray(prev.teamMembers) && prev.teamMembers.length > 0
          ? prev.teamMembers
          : TEAM_MEMBERS;
      const updated = {
        ...prev,
        teamMembers: withNormalizedOrder(currentMembers.filter((m) => m.id !== id)),
      };
      persistToServer(updated);
      return updated;
    });
  };

  const reorderTeamMembers = (newMembers: TeamMember[]) => {
    setSiteData((prev) => {
      const updated = {
        ...prev,
        teamMembers: withNormalizedOrder(newMembers),
      };
      persistToServer(updated);
      return updated;
    });
  };

  const uploadTeamPhotoFile = async (file: File): Promise<string> => {
    const dataUrl = await compressImage(file, 600, 600, 0.88);
    try {
      const res = await fetch('/api/upload-photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dataUrl,
          filename: file.name,
          folder: 'team',
        }),
      });
      if (res.ok) {
        const result = await res.json();
        if (result.url) return result.url;
      }
    } catch (err) {
      console.warn('Team photo upload fallback note:', err);
    }
    return dataUrl;
  };

  const resetTeamToDefault = () => {
    setSiteData((prev) => {
      const updated = {
        ...prev,
        teamMembers: TEAM_MEMBERS,
      };
      persistToServer(updated);
      return updated;
    });
  };

  const restoreVideoDefaults = async () => {
    setSiteData(INITIAL_SITE_DATA);
    try {
      localStorage.removeItem('dataxscape_2k26_state');
      await setPersistentData('siteData', INITIAL_SITE_DATA);
      await fetch('/api/save-site-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(INITIAL_SITE_DATA),
      });
    } catch (e) {
      console.warn('Reset error:', e);
    }
  };

  return (
    <SiteDataContext.Provider
      value={{
        siteData,
        updateCountdown,
        startCountdown,
        stopCountdown,
        rearmCountdown,
        clearBirthAnimation,
        addGalleryPhoto,
        uploadPhotoFile,
        uploadMultipleGalleryPhotos,
        removeGalleryPhoto,
        reorderGalleryPhotos,
        updateGalleryInterval,
        uploadMultipleAboutPhotos,
        removeAboutPhoto,
        updateAboutInterval,
        updateSponsors,
        addSponsorItem,
        updateSponsorItem,
        removeSponsorItem,
        reorderSponsorItems,
        uploadSponsorLogoFile,
        resetSponsorsToDefault,
        addTeamMember,
        updateTeamMember,
        removeTeamMember,
        reorderTeamMembers,
        uploadTeamPhotoFile,
        resetTeamToDefault,
        restoreVideoDefaults,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
};

export const useSiteData = () => {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error('useSiteData must be used within a SiteDataProvider');
  return ctx;
};
