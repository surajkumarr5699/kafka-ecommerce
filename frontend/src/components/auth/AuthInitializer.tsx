'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export function AuthInitializer() {
  const [isClient, setIsClient] = useState(false);
  const { isAuthenticated, user } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return;

    const isAuthPage = pathname === '/login' || 
                      pathname === '/register' || 
                      pathname === '/admin/login';
    
    // Handle admin login page specifically
    if (pathname === '/admin/login') {
      // If already authenticated as admin, redirect to admin dashboard
      if (isAuthenticated && user?.role === 'admin') {
        router.push('/admin/dashboard');
      }
      // If authenticated as regular user, redirect to shop
      else if (isAuthenticated && user?.role !== 'admin') {
        router.push('/shop');
      }
      return;
    }
    
    // Handle regular auth pages
    if (isAuthPage && isAuthenticated) {
      router.push(user?.role === 'admin' ? '/admin/dashboard' : '/shop');
      return;
    }

    // Define public routes that don't require authentication
    const publicRoutes = ['/', '/shop'];
    const isPublicRoute = publicRoutes.includes(pathname) || 
                         pathname.startsWith('/product/');

    // Handle unauthenticated users trying to access protected routes
    if (!isAuthenticated && !isAuthPage && !isPublicRoute) {
      const isAdminRoute = pathname.startsWith('/admin');
      router.push(isAdminRoute ? '/admin/login' : '/login');
      return;
    }

    // Handle role-based access control
    if (isAuthenticated) {
      // If user is admin but trying to access non-admin page, redirect to admin dashboard
      if (user?.role === 'admin' && !pathname.startsWith('/admin')) {
        router.push('/admin/dashboard');
        return;
      }
      // If user is not admin but trying to access admin page, redirect to shop
      if (user?.role !== 'admin' && pathname.startsWith('/admin')) {
        router.push('/shop');
        return;
      }
    }
  }, [isClient, isAuthenticated, user, pathname, router]);

  // Don't render anything, this is just for side effects
  return null;
}
