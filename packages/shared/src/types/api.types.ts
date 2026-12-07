export interface ApiSuccessResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
}

export interface ApiErrorResponse {
  error: string;
}

export interface HealthResponse {
  status: 'ok';
  service: string;
  timestamp: number;
}
