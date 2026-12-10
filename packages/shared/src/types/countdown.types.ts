export interface CountdownSettings {
  targetDate: string;
  isLive: boolean;
  isRunning: boolean;
  hasStarted?: boolean;
  animateBirth?: boolean;
  remainingSeconds?: number;
  targetEpoch?: number;
  staticDays: number;
  staticHours: number;
  staticMinutes: number;
  staticSeconds: number;
  headline: string;
  communityUrl?: string;
  registrationUrl?: string;
  updatedAt?: number;
}

export type SyncEventType = 'START' | 'STOP' | 'REARM' | 'INIT' | 'HEARTBEAT';

export interface SyncPayload {
  type: SyncEventType;
  id?: string;
  hasStarted: boolean;
  isRunning: boolean;
  animateBirth?: boolean;
  targetEpoch?: number;
  remainingSeconds?: number;
  targetDate?: string;
  sentAt?: number;
  skipStageIntro?: boolean;
}
