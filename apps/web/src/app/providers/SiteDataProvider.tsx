import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  DEFAULT_REGISTRATION_URL,
  DEFAULT_TARGET_DATE,
  getAuthoritativeRemainingSeconds,
  resolveRegistrationUrl,
  type CountdownSettings,
  type GalleryPhoto,
  type SiteData,
  type SponsorItem,
  type SponsorSettings,
  type SyncPayload,
} from '@dataxscape/shared';
import { setPersistentData, getPersistentData, compressImage } from '@/services/storage/storage.service';
import { countdownSync } from '@/features/countdown';
import { uploadCompressedPhoto } from '@/features/photo-upload';
import { DEFAULT_SPONSORS } from '@/features/sponsors';
import { TEAM_MEMBERS, TeamMember } from '@/features/team';
import { ASSETS } from '@/constants/assets';

export type {
  CountdownSettings,
  GalleryPhoto,
  SiteData,
  SponsorItem,
  SponsorSettings,
};
export {
  DEFAULT_REGISTRATION_URL,
  DEFAULT_SPONSORS,
  getAuthoritativeRemainingSeconds,
  resolveRegistrationUrl,
};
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
    { id: 'g-1', url: '/assets/images/gallery/gallery1.jpg', title: 'Data Science Lab Workshop' },
    { id: 'g-2', url: '/assets/images/gallery/gallery2.jpg', title: 'Ideation & Prototyping' },
    { id: 'g-3', url: '/assets/images/gallery/gallery3.jpg', title: 'Hardware & IoT Testing' },
    { id: 'g-4', url: '/assets/images/gallery/gallery4.jpg', title: 'Mentor Technical Reviews' },
    { id: 'g-5', url: '/assets/images/gallery/gallery5.jpg', title: 'Grand Finale Showcase' },
  ],
  galleryIntervalSeconds: 4,
  aboutPhotos: [ASSETS.images.about.defaultTeam],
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
  lastStartSignalAt: number;
  updateCountdown: (newCountdown: Partial<CountdownSettings>) => void;
  startCountdown: (options?: { skipStageIntro?: boolean }) => Promise<void>;
  stopCountdown: (currentSecondsRemaining?: number) => Promise<void>;
  rearmCountdown: () => Promise<void>;
  clearBirthAnimation: () => void;
  triggerBirthAnimation: () => void;
  addGalleryPhoto: (photo: Omit<GalleryPhoto, 'id'>) => void;
  uploadPhotoFile: (file: File, title: string) => Promise<void>;
  uploadMultipleGalleryPhotos: (files: FileList | File[]) => Promise<number>;
  removeGalleryPhoto: (id: string) => void;
  reorderGalleryPhotos: (newGallery: GalleryPhoto[]) => void;
  updateGalleryInterval: (seconds: number) => void;
  uploadMultipleAboutPhotos: (files: FileList | File[]) => Promise<number>;
  updateAboutPhoto: (index: number, fileOrUrl: File | string, targetIndex?: number) => Promise<void>;
  reorderAboutPhotos: (newPhotos: string[]) => void;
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
        const customPendingAt = (() => {
          try {
            return Number(localStorage.getItem('dataxscape_custom_target_pending_at') || '0');
          } catch {
            return 0;
          }
        })();
        const activeTargetDate =
          (customPendingAt > 0 && customDate) || cd.targetDate || customDate || DEFAULT_TARGET_DATE;
        const parsedEpoch = new Date(activeTargetDate).getTime();
        const targetEpoch =
          cd.isLive !== false && !isNaN(parsedEpoch)
            ? parsedEpoch
            : cd.targetEpoch || (!isNaN(parsedEpoch) ? parsedEpoch : DEFAULT_TARGET_EPOCH);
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
            hasStarted: cd.hasStarted ?? INITIAL_SITE_DATA.countdown.hasStarted,
            isRunning: cd.isRunning ?? INITIAL_SITE_DATA.countdown.isRunning,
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
  const latestSiteDataRef = useRef<SiteData>(siteData);
  latestSiteDataRef.current = siteData;
  const mountTimeRef = useRef<number>(Date.now());
  const lastMutationAtRef = useRef<number>(0);
  const serverUpdatedAtRef = useRef<number>(siteData.countdown.updatedAt || 0);
  const lastSeenRemoteStartRef = useRef<number>(0);
  const [lastStartSignalAt, setLastStartSignalAt] = useState<number>(0);

  const emitRemoteStartSignal = (sentAt?: number) => {
    const ts = typeof sentAt === 'number' && sentAt > 0 ? sentAt : Date.now();
    if (Date.now() - ts > 15000) return;
    if (ts <= lastSeenRemoteStartRef.current) return;
    lastSeenRemoteStartRef.current = ts;
    try {
      localStorage.setItem('dataxscape_pending_timer_launch', String(ts));
    } catch {}
    setLastStartSignalAt(ts);
  };

  // 1. On mount: Fetch persistent site-data.json from server and IndexedDB
  useEffect(() => {
    let isCancelled = false;

    async function loadData() {
      const loadStartedAt = Date.now();

      // Step A: First fetch authoritative live countdown status from server
      try {
        const statusRes = await fetch('/api/countdown/status');
        if (statusRes.ok) {
          const status = await statusRes.json();
          if (status && !isCancelled && lastMutationAtRef.current <= loadStartedAt) {
            setSiteData((prev) => {
              const isRunning = typeof status.isRunning === 'boolean' ? status.isRunning : prev.countdown.isRunning;
              const hasStarted = typeof status.hasStarted === 'boolean' ? status.hasStarted : prev.countdown.hasStarted;
              const remainingSeconds = typeof status.remainingSeconds === 'number' ? status.remainingSeconds : prev.countdown.remainingSeconds;
              const nextTargetDate =
                typeof status.targetDate === 'string' && status.targetDate.length > 0
                  ? status.targetDate
                  : prev.countdown.targetDate;
              const nextEpoch =
                typeof status.targetEpoch === 'number' && status.targetEpoch > 0
                  ? status.targetEpoch
                  : prev.countdown.targetEpoch;
              return {
                ...prev,
                countdown: {
                  ...prev.countdown,
                  isRunning,
                  hasStarted,
                  animateBirth: false, // Never re-trigger birth on refresh
                  remainingSeconds,
                  targetDate: nextTargetDate,
                  targetEpoch: nextEpoch,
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
          if (serverData && !isCancelled && lastMutationAtRef.current <= loadStartedAt) {
            const serverUpdatedAt = Number(serverData.countdown?.updatedAt || 0);
            serverUpdatedAtRef.current = Math.max(serverUpdatedAtRef.current, serverUpdatedAt);

            let customTarget = '';
            let customPendingAt = 0;
            try {
              customTarget = localStorage.getItem('dataxscape_custom_target_date') || '';
              customPendingAt = Number(localStorage.getItem('dataxscape_custom_target_pending_at') || '0');
            } catch {}

            const serverTargetDate = serverData.countdown?.targetDate;
            const keepPendingLocal = Boolean(
              customPendingAt > 0 && customTarget && customPendingAt > serverUpdatedAt
            );

            // Sync local cache to authoritative server targetDate whenever server wins
            if (serverTargetDate && !keepPendingLocal) {
              try {
                localStorage.setItem('dataxscape_custom_target_date', serverTargetDate);
                localStorage.removeItem('dataxscape_custom_target_pending_at');
              } catch {}
            }

            setSiteData((prev) => {
              const sp = serverData.sponsors || {};
              const sponsorItems = Array.isArray(sp.items)
                ? sp.items
                : Array.isArray(prev.sponsors.items)
                ? prev.sponsors.items
                : DEFAULT_SPONSORS;

              const activeTargetDate = keepPendingLocal
                ? customTarget
                : serverTargetDate || customTarget || prev.countdown.targetDate || DEFAULT_TARGET_DATE;
              const isLive = serverData.countdown?.isLive ?? prev.countdown.isLive;
              const parsedEpoch = new Date(activeTargetDate).getTime();
              const targetEpoch =
                isLive !== false && !isNaN(parsedEpoch)
                  ? parsedEpoch
                  : serverData.countdown?.targetEpoch || (!isNaN(parsedEpoch) ? parsedEpoch : prev.countdown.targetEpoch);
              const remSecs =
                isLive === false && typeof serverData.countdown?.remainingSeconds === 'number'
                  ? serverData.countdown.remainingSeconds
                  : Math.max(0, Math.ceil(((targetEpoch || 0) - Date.now()) / 1000));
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
                  ...(serverData.countdown || {}),
                  headline: serverData.countdown?.headline ?? prev.countdown.headline,
                  targetDate: activeTargetDate,
                  targetEpoch,
                  isLive,
                  isRunning: serverData.countdown?.isRunning ?? true,
                  hasStarted: serverData.countdown?.hasStarted ?? true,
                  animateBirth: false,
                  remainingSeconds: remSecs,
                  staticDays: d,
                  staticHours: h,
                  staticMinutes: m,
                  staticSeconds: s,
                  updatedAt: Math.max(serverUpdatedAt, prev.countdown.updatedAt || 0),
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
      const msgSentAt = Number(payload.sentAt || 0);
      const baselineAt = Math.max(
        lastMutationAtRef.current,
        serverUpdatedAtRef.current,
        mountTimeRef.current - 15000
      );
      if (msgSentAt > 0 && msgSentAt < baselineAt) {
        return;
      }

      if (payload.type === 'START' && !payload.skipStageIntro) {
        emitRemoteStartSignal(payload.sentAt);
      } else if (payload.type === 'STOP' || payload.type === 'REARM') {
        try {
          localStorage.removeItem('dataxscape_pending_timer_launch');
        } catch {}
      }

      if (payload.targetDate) {
        try {
          localStorage.setItem('dataxscape_custom_target_date', payload.targetDate);
          localStorage.removeItem('dataxscape_custom_target_pending_at');
        } catch {}
      }

      console.log('[SiteDataContext] Real-time cloud sync received:', payload);
      setSiteData((prev) => {
        const isRunning = payload.isRunning;
        const hasStarted = payload.hasStarted;
        const targetDate = payload.targetDate ?? prev.countdown.targetDate;
        const parsedFromDate = targetDate ? new Date(targetDate).getTime() : NaN;
        const targetEpoch =
          payload.targetEpoch ??
          (!isNaN(parsedFromDate) ? parsedFromDate : prev.countdown.targetEpoch);

        // Animate birth only if action is START and triggered recently (<15 seconds ago)
        const isRecent = Boolean(payload.sentAt && Math.abs(Date.now() - payload.sentAt) < 15000);
        const animateBirth = payload.type === 'START' && isRecent && !prev.countdown.isRunning;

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
            if (payload.type === 'START' && !payload.skipStageIntro) {
              emitRemoteStartSignal(payload.sentAt);
            } else if (payload.type === 'STOP' || payload.type === 'REARM') {
              try {
                localStorage.removeItem('dataxscape_pending_timer_launch');
              } catch {}
            }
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
            if (payload.type === 'START' && !payload.skipStageIntro) {
              emitRemoteStartSignal(payload.serverTime || Date.now());
            } else if (payload.type === 'STOP' || payload.type === 'REARM') {
              try {
                localStorage.removeItem('dataxscape_pending_timer_launch');
              } catch {}
            }
            if (Date.now() - lastMutationAtRef.current < 3000) return;

            setSiteData((prev) => {
              const newRemaining = typeof payload.remainingSeconds === 'number'
                ? payload.remainingSeconds
                : prev.countdown.remainingSeconds;

              const isRunning = typeof payload.isRunning === 'boolean' ? payload.isRunning : prev.countdown.isRunning;
              const hasStarted = typeof payload.hasStarted === 'boolean'
                ? payload.hasStarted
                : (isRunning ? true : Boolean(prev.countdown.hasStarted));
              
              const animateBirth = payload.type === 'START';
              const nextTargetDate = payload.targetDate || prev.countdown.targetDate;
              const nextEpoch =
                typeof payload.targetEpoch === 'number' && payload.targetEpoch > 0
                  ? payload.targetEpoch
                  : isRunning
                  ? prev.countdown.targetEpoch
                  : undefined;

              if (
                prev.countdown.isRunning === isRunning &&
                prev.countdown.hasStarted === hasStarted &&
                !animateBirth &&
                Math.abs((prev.countdown.remainingSeconds || 0) - (newRemaining || 0)) <= 1 &&
                prev.countdown.targetEpoch === nextEpoch &&
                prev.countdown.targetDate === nextTargetDate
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
                  targetEpoch: nextEpoch,
                  targetDate: nextTargetDate,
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

    // Step G: Polling fallback every 5s
    const pollInterval = setInterval(async () => {
      try {
        if (Date.now() - lastMutationAtRef.current < 6000) return;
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
              const nextTargetDate = status.targetDate || prev.countdown.targetDate;
              const nextEpoch =
                typeof status.targetEpoch === 'number' && status.targetEpoch > 0
                  ? status.targetEpoch
                  : isRunning
                  ? prev.countdown.targetEpoch
                  : undefined;

              if (
                prev.countdown.isRunning === isRunning &&
                prev.countdown.hasStarted === hasStarted &&
                !prev.countdown.animateBirth
              ) {
                if (isRunning) {
                  if (
                    (nextEpoch && prev.countdown.targetEpoch !== nextEpoch) ||
                    nextTargetDate !== prev.countdown.targetDate
                  ) {
                    return {
                      ...prev,
                      countdown: {
                        ...prev.countdown,
                        targetEpoch: nextEpoch,
                        targetDate: nextTargetDate,
                      },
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
                  Math.abs(prev.countdown.remainingSeconds - newRemaining) < 1 &&
                  nextTargetDate === prev.countdown.targetDate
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
                  targetEpoch: nextEpoch,
                  targetDate: nextTargetDate,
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

  // Explicit helper to save content changes to server without triggering state loops
  const persistToServer = async (updatedData: SiteData): Promise<boolean> => {
    try {
      const res = await fetch('/api/site-data/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData),
      });
      return res.ok;
    } catch (err) {
      console.warn('Server save background note:', err);
      return false;
    }
  };

  const updateCountdown = (newCountdown: Partial<CountdownSettings>) => {
    const prev = latestSiteDataRef.current;
    const now = Date.now();
    lastMutationAtRef.current = now;

    let targetDate = newCountdown.targetDate !== undefined ? newCountdown.targetDate : prev.countdown.targetDate;
    const isLive = newCountdown.isLive !== undefined ? newCountdown.isLive : prev.countdown.isLive;
    let isRunning = newCountdown.isRunning !== undefined ? newCountdown.isRunning : prev.countdown.isRunning;
    let hasStarted = newCountdown.hasStarted !== undefined ? newCountdown.hasStarted : prev.countdown.hasStarted;
    let targetEpoch = newCountdown.targetEpoch !== undefined ? newCountdown.targetEpoch : prev.countdown.targetEpoch;
    let remainingSeconds = newCountdown.remainingSeconds !== undefined ? newCountdown.remainingSeconds : prev.countdown.remainingSeconds;
    let staticDays = newCountdown.staticDays !== undefined ? newCountdown.staticDays : prev.countdown.staticDays;
    let staticHours = newCountdown.staticHours !== undefined ? newCountdown.staticHours : prev.countdown.staticHours;
    let staticMinutes = newCountdown.staticMinutes !== undefined ? newCountdown.staticMinutes : prev.countdown.staticMinutes;
    let staticSeconds = newCountdown.staticSeconds !== undefined ? newCountdown.staticSeconds : prev.countdown.staticSeconds;
    let dateModified = false;

    // 1. If targetDate is modified (e.g. from datetime-local input), recalculate all remaining seconds, epoch, and static numbers!
    if (newCountdown.targetDate !== undefined && newCountdown.targetDate !== '') {
      const targetMs = new Date(newCountdown.targetDate).getTime();
      if (!isNaN(targetMs)) {
        const diffSecs = Math.max(0, Math.ceil((targetMs - now) / 1000));
        targetEpoch = targetMs;
        remainingSeconds = diffSecs;
        staticDays = Math.floor(diffSecs / 86400);
        staticHours = Math.floor((diffSecs % 86400) / 3600);
        staticMinutes = Math.floor((diffSecs % 3600) / 60);
        staticSeconds = diffSecs % 60;
        isRunning = true;
        hasStarted = true;
        dateModified = true;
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
      const totalSecs = d * 86400 + h * 3600 + m * 60 + s;
      remainingSeconds = totalSecs;
      targetEpoch = now + totalSecs * 1000;
      targetDate = new Date(targetEpoch).toISOString();
      staticDays = d;
      staticHours = h;
      staticMinutes = m;
      staticSeconds = s;
      isRunning = true;
      hasStarted = true;
      dateModified = true;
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
      updatedAt: now,
    };

    const updated: SiteData = {
      ...prev,
      countdown: updatedCountdown,
    };

    latestSiteDataRef.current = updated;
    serverUpdatedAtRef.current = now;
    setSiteData(updated);

    if (dateModified) {
      try {
        localStorage.setItem('dataxscape_custom_target_date', targetDate);
        localStorage.setItem('dataxscape_custom_target_pending_at', String(now));
      } catch {}
    }

    const syncPayload: SyncPayload = {
      type: isRunning ? 'START' : 'STOP',
      hasStarted: Boolean(hasStarted),
      isRunning: Boolean(isRunning),
      remainingSeconds,
      targetEpoch,
      targetDate,
      sentAt: now,
    };

    countdownSync.publish(syncPayload);

    try {
      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        const bc = new BroadcastChannel('dataxscape_countdown_sync');
        bc.postMessage(syncPayload);
        bc.close();
      }
    } catch {}

    persistToServer(updated).then((ok) => {
      if (ok && dateModified) {
        try {
          const currentPending = Number(localStorage.getItem('dataxscape_custom_target_pending_at') || '0');
          if (currentPending <= now) {
            localStorage.removeItem('dataxscape_custom_target_pending_at');
          }
        } catch {}
      }
    });
  };

  // Remote trigger: Start countdown
  const startCountdown = async (options?: { skipStageIntro?: boolean }) => {
    const cd = latestSiteDataRef.current.countdown;
    const now = Date.now();
    lastMutationAtRef.current = now;
    const skipStageIntro = Boolean(options?.skipStageIntro);

    if (!skipStageIntro) {
      emitRemoteStartSignal(now);
    } else {
      try {
        localStorage.removeItem('dataxscape_pending_timer_launch');
      } catch {}
    }

    let startFrom = cd.remainingSeconds;
    let targetEpoch = 0;

    if (cd.targetDate && cd.isLive !== false) {
      const targetMs = new Date(cd.targetDate).getTime();
      if (!isNaN(targetMs)) {
        targetEpoch = targetMs;
        startFrom = Math.max(0, Math.ceil((targetMs - now) / 1000));
      }
    }

    if (!targetEpoch) {
      if (typeof startFrom !== 'number' || startFrom <= 0) {
        startFrom =
          (cd.staticDays || 0) * 86400 +
          (cd.staticHours || 0) * 3600 +
          (cd.staticMinutes || 0) * 60 +
          (cd.staticSeconds || 0);
      }
      if (startFrom <= 0) {
        startFrom = 53 * 86400;
      }
      targetEpoch = now + startFrom * 1000;
    }

    const activeTargetDate = cd.targetDate;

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
        targetDate: activeTargetDate,
        updatedAt: now,
      },
    }));

    const payload: SyncPayload = {
      type: 'START',
      hasStarted: true,
      isRunning: true,
      animateBirth: true,
      remainingSeconds: startFrom,
      targetEpoch,
      targetDate: activeTargetDate,
      sentAt: now,
      skipStageIntro,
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
        body: JSON.stringify({
          remainingSeconds: startFrom,
          targetEpoch,
          targetDate: activeTargetDate,
          skipStageIntro,
        }),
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
                targetEpoch:
                  typeof data.targetEpoch === 'number' && data.targetEpoch > 0
                    ? data.targetEpoch
                    : targetEpoch,
                targetDate: data.targetDate || prev.countdown.targetDate,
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

  const triggerBirthAnimation = () => {
    setSiteData((prev) => ({
      ...prev,
      countdown: {
        ...prev.countdown,
        isRunning: true,
        hasStarted: true,
        animateBirth: true,
      },
    }));
  };

  // Remote trigger: Stop/Pause countdown
  const stopCountdown = async (currentSecondsRemaining?: number) => {
    const cd = latestSiteDataRef.current.countdown;
    lastMutationAtRef.current = Date.now();
    try {
      localStorage.removeItem('dataxscape_pending_timer_launch');
    } catch {}

    let remainingSecs = typeof currentSecondsRemaining === 'number'
      ? currentSecondsRemaining
      : cd.remainingSeconds;

    if (typeof remainingSecs !== 'number' || remainingSecs <= 0) {
      if (cd.targetEpoch) {
        remainingSecs = Math.max(0, Math.ceil((cd.targetEpoch - Date.now()) / 1000));
      } else if (cd.targetDate) {
        const targetMs = new Date(cd.targetDate).getTime();
        if (!isNaN(targetMs)) {
          remainingSecs = Math.max(0, Math.ceil((targetMs - Date.now()) / 1000));
        }
      }
    }

    if (typeof remainingSecs !== 'number' || remainingSecs <= 0) {
      remainingSecs =
        (cd.staticDays || 0) * 86400 +
        (cd.staticHours || 0) * 3600 +
        (cd.staticMinutes || 0) * 60 +
        (cd.staticSeconds || 0);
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
      targetDate: cd.targetDate,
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
    lastMutationAtRef.current = Date.now();
    try {
      localStorage.removeItem('dataxscape_pending_timer_launch');
    } catch {}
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

  // Upload an image file, save to disk, and add to gallery
  const uploadPhotoFile = async (file: File, title: string) => {
    const url = await uploadCompressedPhoto(file, 'gallery');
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
          aboutPhotos: [...(prev.aboutPhotos || ['/assets/images/about/about-team.jpg']), ...uploadedUrls],
        };
        persistToServer(updated);
        return updated;
      });
    }
    return uploadedUrls.length;
  };

  const updateAboutPhoto = async (index: number, fileOrUrl: File | string, targetIndex?: number) => {
    const resolvedUrl =
      typeof fileOrUrl === 'string'
        ? fileOrUrl.trim()
        : await uploadCompressedPhoto(fileOrUrl, 'about');

    if (!resolvedUrl) return;

    setSiteData((prev) => {
      const current = [...(prev.aboutPhotos || ['/assets/images/about/about-team.jpg'])];
      if (index < 0 || index >= current.length) return prev;
      current[index] = resolvedUrl;

      if (typeof targetIndex === 'number' && !isNaN(targetIndex)) {
        const clampedTarget = Math.max(0, Math.min(current.length - 1, targetIndex));
        if (clampedTarget !== index) {
          const [moved] = current.splice(index, 1);
          current.splice(clampedTarget, 0, moved);
        }
      }

      const updated = {
        ...prev,
        aboutPhotos: current,
      };
      persistToServer(updated);
      return updated;
    });
  };

  const reorderAboutPhotos = (newPhotos: string[]) => {
    setSiteData((prev) => {
      const updated = {
        ...prev,
        aboutPhotos: newPhotos,
      };
      persistToServer(updated);
      return updated;
    });
  };

  const removeAboutPhoto = (index: number) => {
    setSiteData((prev) => {
      const current = prev.aboutPhotos || ['/assets/images/about/about-team.jpg'];
      const updatedList = current.filter((_, idx) => idx !== index);
      const updated = {
        ...prev,
        aboutPhotos: updatedList.length > 0 ? updatedList : ['/assets/images/about/about-team.jpg'],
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

      const res = await fetch('/api/uploads/photo', {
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

  const uploadTeamPhotoFile = (file: File): Promise<string> =>
    uploadCompressedPhoto(file, 'team', 600, 600, 0.88);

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
      await fetch('/api/site-data/save', {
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
        lastStartSignalAt,
        updateCountdown,
        startCountdown,
        stopCountdown,
        rearmCountdown,
        clearBirthAnimation,
        triggerBirthAnimation,
        addGalleryPhoto,
        uploadPhotoFile,
        uploadMultipleGalleryPhotos,
        removeGalleryPhoto,
        reorderGalleryPhotos,
        updateGalleryInterval,
        uploadMultipleAboutPhotos,
        updateAboutPhoto,
        reorderAboutPhotos,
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
