export function getRedirectToParam(url: string, isMiddleware: boolean = false): string {
  try {
    //cause redirect to localhost on the development environment
    if (url.includes('localhost:3001') && !process.env.NEXT_PUBLIC_FRONTEND_URL?.includes('localhost')) {
      url = process.env.NEXT_PUBLIC_FRONTEND_URL as string;
    }
    const parsedUrl = new URL(url);
    const redirectTo = parsedUrl.searchParams.get('redirectTo');

    // If there's a redirectTo parameter, use it
    if (redirectTo) {
      return decodeURIComponent(redirectTo);
    }
    
    // If no redirectTo parameter, return appropriate default
    // For middleware, return '/' for unauthenticated users
    // For other cases, return '/dashboard' for authenticated users
    return isMiddleware ? '/' : '/dashboard';
  } catch (error) {
    console.error('Invalid URL:', error);
    return isMiddleware ? '/' : '/dashboard';
  }
}
