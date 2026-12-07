export const API_ENDPOINTS = {
  health: '/api/health',
  siteData: '/api/site-data',
  saveSiteData: '/api/site-data/save',
  uploadPhoto: '/api/uploads/photo',
  countdown: {
    status: '/api/countdown/status',
    start: '/api/countdown/start',
    stop: '/api/countdown/stop',
    rearm: '/api/countdown/rearm',
    events: '/api/countdown/events',
  },
} as const;
