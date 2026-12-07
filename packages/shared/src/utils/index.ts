import { DEFAULT_REGISTRATION_URL } from '../constants';
import type { CountdownSettings } from '../types/countdown.types';

export function resolveRegistrationUrl(url?: string): string {
  const cleaned = (url || '').trim();
  if (!cleaned || /^https?:\/\/forms\.google\.com\/?$/i.test(cleaned)) {
    return DEFAULT_REGISTRATION_URL;
  }
  return cleaned;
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

  if (typeof countdown.targetEpoch === 'number' && countdown.targetEpoch > 0) {
    const currentServerTime = Date.now() + serverTimeOffset;
    return Math.max(0, Math.ceil((countdown.targetEpoch - currentServerTime) / 1000));
  }

  if (typeof countdown.remainingSeconds === 'number') {
    return countdown.remainingSeconds;
  }
  return 0;
}
