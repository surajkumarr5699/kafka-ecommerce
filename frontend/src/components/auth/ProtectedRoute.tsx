'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

type ProtectedRouteProps = {
  children: React.ReactNode;
  adminOnly?: boolean;
};

export function ProtectedRoute({ children, adminOnly = false }: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push(adminOnly ? '/admin/login' : '/login');
      return;
    }

    if (adminOnly && user?.role !== 'admin') {
      router.push('/');
    }
  }, [isAuthenticated, user, router, adminOnly]);

  if (!isAuthenticated || (adminOnly && user?.role !== 'admin')) {
    return null; // or a loading spinner
  }

  return <>{children}</>;
}
