'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShoppingCart, Shield, Package, User, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';
import { useEffect, useState } from 'react';
import { toast } from '@/lib/toast';

export default function HomePage() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    router.push('/');
  };

  if (!isClient) {
    return null; // Prevent hydration mismatch
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <ShoppingCart className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold">E-Commerce Platform</span>
          </div>
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <Button variant="ghost" onClick={handleLogout} className="flex items-center gap-2">
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
                <Link href={user?.role === 'admin' ? '/admin/dashboard' : '/shop'}>
                  <Button className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    {user?.role === 'admin' ? 'Dashboard' : 'My Account'}
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost">Login</Button>
                </Link>
                <Link href="/register">
                  <Button>{isAuthenticated ? 'Shop Now' : 'Get Started'}</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-5xl font-bold mb-6 text-gray-900">
          Modern E-Commerce Platform
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Experience seamless shopping with our microservices-powered platform.
          Real-time inventory, instant payments, and order tracking.
        </p>
        <div className="flex justify-center">
          <Link href={isAuthenticated ? (user?.role === 'admin' ? '/admin/dashboard' : '/shop') : '/shop'}>
            <Button size="lg">
              {isAuthenticated ? (user?.role === 'admin' ? 'Go to Dashboard' : 'Continue Shopping') : 'Explore Products'}
            </Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-lg shadow-md text-center">
            <ShoppingCart className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Easy Shopping</h3>
            <p className="text-gray-600">
              Browse products, add to cart, and checkout with ease
            </p>
          </div>
          <div className="bg-white p-8 rounded-lg shadow-md text-center">
            <Package className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Real-time Tracking</h3>
            <p className="text-gray-600">
              Track your orders in real-time from placement to delivery
            </p>
          </div>
          <div className="bg-white p-8 rounded-lg shadow-md text-center">
            <Shield className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Secure Payments</h3>
            <p className="text-gray-600">
              Safe and secure payment processing for all transactions
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-gray-50 mt-20">
        <div className="container mx-auto px-4 py-8 text-center text-gray-600">
          <p>© 2024 E-Commerce Platform. Built with microservices architecture.</p>
        </div>
      </footer>
    </div>
  );
}
