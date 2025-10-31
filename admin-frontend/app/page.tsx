'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/authStore';

export default function Home() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient) {
      if (!isAuthenticated) {
        router.push('/login');
      } else {
        router.push('/dashboard');
      }
    }
  }, [isClient, isAuthenticated, router]);

  if (!isClient) {
    return null; // Prevent hydration mismatch
  }

  return null; // Or a loading spinner if needed
}
