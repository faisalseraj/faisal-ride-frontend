"use client";

/**
 * API Interceptor for monitoring server connectivity issues
 * 
 * This interceptor only records failures for genuine server maintenance/connectivity issues:
 * - Network errors (Failed to fetch, NetworkError, etc.)
 * - Gateway errors (502, 503, 504, 521-524)
 * - Connection timeouts and server unreachable scenarios
 * 
 * It does NOT record application-level errors like:
 * - 403 Forbidden (user not authorized)
 * - 404 Not Found (endpoint doesn't exist)
 * - 500 Internal Server Error (application error)
 * - Other 4xx/5xx errors that are not server maintenance related
 */

// Global API failure monitor instance
let apiFailureMonitor: any | null = null;

export const setApiFailureMonitor = (monitor: any) => {
  apiFailureMonitor = monitor;
};

export const getApiFailureMonitor = () => apiFailureMonitor;

// Enhanced fetch function that monitors API failures
export const monitoredFetch = async (
  url: string,
  options: RequestInit = {}
): Promise<Response> => {
  try {
    const response = await fetch(url, options);
    
    // Record success if we have a monitor
    if (apiFailureMonitor && response.ok) {
      apiFailureMonitor.recordApiSuccess();
    }
    
    // Only record failures for genuine server connectivity issues
    // Don't record 4xx errors (client errors like 403, 404) or 5xx errors (server errors like 500)
    // These are application-level errors, not server maintenance issues
    if (apiFailureMonitor && !response.ok) {
      // Only record if it's a server connectivity issue
      // 0 status = network error, 502-504 = gateway errors, 503 = service unavailable
      if (response.status === 0 || 
          response.status === 502 || // Bad Gateway
          response.status === 503 || // Service Unavailable
          response.status === 504 || // Gateway Timeout
          response.status === 521 || // Web server is down
          response.status === 522 || // Connection timed out
          response.status === 523 || // Origin is unreachable
          response.status === 524) { // A timeout occurred
        const errorText = await response.text().catch(() => 'Unknown error');
        apiFailureMonitor.recordApiFailure(
          `Server connectivity issue: ${url} (${response.status})`,
          response.status
        );
      }
    }
    
    return response;
  } catch (error) {
    // Record network errors (genuine connectivity issues)
    if (apiFailureMonitor) {
      const errorMessage = error instanceof Error ? error.message : 'Network error';
      
      // Only record if it's a genuine network/connectivity error
      if (errorMessage.includes('Failed to fetch') || 
          errorMessage.includes('NetworkError') ||
          errorMessage.includes('TypeError') ||
          errorMessage.includes('AbortError')) {
        apiFailureMonitor.recordApiFailure(
          `Network connectivity error: ${url} - ${errorMessage}`
        );
      }
    }
    
    throw error;
  }
};

// Enhanced call function for the existing API service
export const monitoredCall = async <T>(
  url: string,
  options: RequestInit = {}
): Promise<T> => {
  const response = await monitoredFetch(url, options);
  
  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(`API call failed: ${response.status} - ${errorText}`);
  }
  
  return response.json();
};
