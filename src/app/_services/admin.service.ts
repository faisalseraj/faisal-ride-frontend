import { call } from '.';

export interface SystemHealth {
  status: 'healthy' | 'degraded' | 'error';
  uptime: {
    hours: number;
    minutes: number;
    percentage: string;
  };
  database: {
    status: string;
    connected: boolean;
  };
  metrics: {
    requestsThisMonth: number;
    bookingsThisMonth: number;
    activeUsers: number;
    successRate: string;
  };
  lastChecked: string;
  error?: string;
}

export interface SystemAlert {
  id: string;
  type: 'info' | 'warning' | 'error';
  severity: 'low' | 'medium' | 'high';
  message: string;
  timestamp: string;
}

/**
 * Get system health metrics
 */
export const getSystemHealth = async ()=> {
  return await call<SystemHealth>({
    method: 'GET',
    path: 'v1/admin/system-health',
  });
};

/**
 * Get system alerts
 */
export const getSystemAlerts = async () => {
  return await call<SystemAlert[]>({
    method: 'GET',
    path: 'v1/admin/system-alerts',
  });
};

