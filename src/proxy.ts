'use server';

import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { ROUTES_BY_ROLE } from './app/_routes/routes';
import { getRedirectToParam } from './app/_utils/queryParams';

// Constants
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Static routes that don't require authentication
const PUBLIC_ROUTES = [
  '/',
  '/auth',
  '/404',
  '/tow-invite',
  '/api',
  '/_next',
  '/favicon.ico',
  '/manifest.json',
  '/service-worker.js',
  '/sw.js',
  '/images',
  '/public',
  '/icon-192x192.png',
  '/icon-512x512.png',
  '/icon.png',
  '/next.svg',
  '/vercel.svg',
  '/window.svg',
  '/.well-known',
  '/workbox-1bb06f5e.js',
] as const;

// Dynamic routes that need special handling
const DYNAMIC_ROUTES = {
  '/tow-request': /^\/tow-request\/[^\/]+\/invoice$/,
  '/tow-requests': /^\/tow-requests\/[^\/]+$/,
} as const;

// Cache for user roles to avoid repeated parsing
const userRoleCache = new Map<string, { user: any; timestamp: number }>();

// Function to clear user cache
function clearUserCache(userCookie?: string): void {
  if (userCookie) {
    // Clear specific user's cache
    userRoleCache.delete(userCookie);
  } else {
    // Clear all cache
    userRoleCache.clear();
  }
}

// Types
interface CachedUser {
  user: any;
  timestamp: number;
}

// Utility functions
function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some(route => pathname.startsWith(route));
}

function isDynamicRoute(pathname: string): boolean {
  return Object.values(DYNAMIC_ROUTES).some(pattern => pattern.test(pathname));
}

function isStaticAsset(pathname: string): boolean {
  return pathname.startsWith('/_next/') || 
         pathname.startsWith('/api/') || 
         pathname.startsWith('/images/') ||
         pathname.startsWith('/public/') ||
         pathname.includes('/dashboard/') ||
         !!pathname.match(/\.(png|jpg|jpeg|gif|webp|svg|ico|css|js|woff|woff2|ttf|eot|map|webmanifest)$/i) ||
         pathname.startsWith('/.well-known/');
}

function getUserFromCache(userCookie: string): any | null {
  const cached = userRoleCache.get(userCookie);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.user;
  }
  // Remove expired cache entry
  if (cached) {
    userRoleCache.delete(userCookie);
  }
  return null;
}

function setUserCache(userCookie: string, user: any): void {
  userRoleCache.set(userCookie, { user, timestamp: Date.now() });
}

function parseUserCookie(userCookie: string): any | null {
  try {
    return JSON.parse(userCookie);
  } catch (error) {
    console.error('Invalid user cookie:', error);
    return null;
  }
}

function createUserWithDefaults(decodedUser: any) {
  return {
    userType: decodedUser?.userType || 'renter',
    isSuperAdmin: decodedUser?.isSuperAdmin || false,
    isTowOperator: decodedUser?.isTowOperator || false,
    isPaidParkingSpaceProvider: decodedUser?.isPaidParkingSpaceProvider || false,
    ...decodedUser
  };
}

function checkUserAccess(user: any, pathname: string): boolean {
  const eligibleLinks = ROUTES_BY_ROLE(user)[user.userType];
  return eligibleLinks?.some((link) => pathname.startsWith(link.path)) ?? false;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Debug logging for image requests
  if (pathname.startsWith('/images/') || pathname.includes('/dashboard/')) {
    console.log('Image request:', pathname, 'User-Agent:', request.headers.get('user-agent'));
  }
  
  // Explicit check for image files - return immediately with proper headers
  if (pathname.startsWith('/images/') || 
      pathname.match(/\.(png|jpg|jpeg|gif|webp|svg|ico)$/i) ||
      pathname.includes('/dashboard/')) {
    const response = NextResponse.next();
    
    // Add cache-busting headers for images
    response.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    response.headers.set('ETag', `"${Date.now()}"`);
    response.headers.set('Last-Modified', new Date().toUTCString());
    
    return response;
  }
  
  // Early return for static assets and public routes
  if (isStaticAsset(pathname) || isPublicRoute(pathname)) {
    return NextResponse.next();
  }

  const token = request.cookies.get('token');
    console.log("herexxx", )
  // Redirect authenticated users away from auth pages
  if (pathname.startsWith('/auth/signin') && token) {
    // Get the redirectTo parameter from the URL
    const redirectTo = request.nextUrl.searchParams.get('redirectTo');
    let redirectUrl = '/dashboard'; // Default to dashboard
    console.log("hereyyyy", redirectTo)
    
    if (redirectTo) {
      // If there's a specific redirect URL, use it
      redirectUrl = decodeURIComponent(redirectTo);
    } else {
      // If no redirect URL specified, try to determine user's default route
      const user = request.cookies.get('user');
      if (user) {
        try {
          const userData = JSON.parse(user.value);
          const userType = userData?.userType;
          
          // Redirect based on user type
          switch (userType) {
            case 'parking-spaces-provider-owner':
              redirectUrl = '/parking-spaces';
              break;
            case 'tow-company-manager':
            case 'tow-company-owner':
              redirectUrl = '/tow-requests';
              break;
            case 'tow-company-employee':
              redirectUrl = '/tow-requests';
              break;
            default:
              redirectUrl = '/dashboard';
          }
        } catch (error) {
          console.error('Error parsing user data:', error);
          redirectUrl = '/dashboard';
        }
      }
    }
    
    return NextResponse.redirect(new URL(redirectUrl, request.url));
  }

  // Check if route is protected
  const isProtectedRoute = !isPublicRoute(pathname);
  
  if (isProtectedRoute && !token) {
    // Clear cache when no token is present (user logged out)
    clearUserCache();
    const url = getRedirectToParam(request.url, true);
    const encoded = encodeURIComponent(url);
    return NextResponse.redirect(new URL(`/auth/signin?redirectTo=${encoded}`, request.url));
  }

  // Handle dynamic routes (like invoice pages)
  if (isDynamicRoute(pathname)) {
    // For dynamic routes, we'll allow access if user has token
    // The actual authorization will be handled in the component
    return NextResponse.next();
  }

  // Check user permissions for static routes
  const user = request.cookies.get('user');
  if (user && isProtectedRoute) {
    let decodedUser: any;
    
    // Try to get from cache first
    const cachedUser = getUserFromCache(user.value);
    if (cachedUser) {
      decodedUser = cachedUser;
    } else {
      decodedUser = parseUserCookie(user.value);
      if (!decodedUser) {
        // Clear cache for this user since cookie is invalid
        clearUserCache(user.value);
        return NextResponse.redirect(new URL('/auth/signin', request.url));
      }
      setUserCache(user.value, decodedUser);
    }

    // Ensure user has required flags with defaults
    const userWithFlags = createUserWithDefaults(decodedUser);

    // Check if user has access to the current route
    if (!checkUserAccess(userWithFlags, pathname)) {
      if (!pathname.startsWith('/404') && pathname !== '/') {
        return NextResponse.redirect(new URL('/404', request.url));
      }
    }
  } else if (isProtectedRoute && !user) {
    // If no user cookie but route is protected, clear any stale cache
    clearUserCache();
  }

  return NextResponse.next();
}
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next (all Next.js internal files)
     * - favicon.ico (favicon file)
     * - images (public images)
     * - All static assets and well-known files
     */
    '/((?!api|_next|favicon.ico|images|sw.js|manifest.json|socket.io|public|\\.well-known|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff|woff2|ttf|eot|map|webmanifest)).*)',
  ],
};
