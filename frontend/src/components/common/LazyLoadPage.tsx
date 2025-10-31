'use client';

import { useEffect, useState } from 'react';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

interface LazyLoadPageProps {
  children: React.ReactNode;
  loadingText?: string;
}

export function LazyLoadPage({ children, loadingText = 'Loading...' }: LazyLoadPageProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <LoadingSpinner size={48} className="mx-auto" />
          <p className="text-lg font-medium">{loadingText}</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
