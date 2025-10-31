'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { stockApi } from '@/lib/api/stockService';
import { InventoryItem } from '@/types';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { toast } from '@/lib/toast';
import { ShoppingCart, LogOut, Package2, User } from 'lucide-react';
import Image from 'next/image';
import { formatCurrency } from '@/lib/utils';
import { LazyLoadPage } from '@/components/common/LazyLoadPage';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

function ShopPageContent() {
  const [products, setProducts] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { addItem, getTotalItems } = useCartStore();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    loadProducts();
  }, [isAuthenticated, router]);

  const loadProducts = async () => {
    try {
      const data = await stockApi.getAllInventory();
      setProducts(data);
    } catch (error) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (product: InventoryItem) => {
    if (product.availableQuantity <= 0) {
      toast.error('Product out of stock');
      return;
    }

    addItem({
      productId: product.productId,
      productName: product.productName,
      quantity: 1,
      price: product.price,
      image: product.image,
    });
    toast.success(`${product.productName} added to cart`);
  };

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <LoadingSpinner size={48} className="mx-auto" />
          <p className="text-lg font-medium">Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ShoppingCart className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold">Shop</span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <User className="h-5 w-5" />
                <span className="text-sm">{user?.name}</span>
              </div>
              <Link href="/orders">
                <Button variant="outline">My Orders</Button>
              </Link>
              <Link href="/cart">
                <Button variant="outline" className="relative">
                  <ShoppingCart className="h-5 w-5 mr-2" />
                  Cart
                  {getTotalItems() > 0 && (
                    <Badge className="absolute -top-2 -right-2 h-6 w-6 flex items-center justify-center p-0">
                      {getTotalItems()}
                    </Badge>
                  )}
                </Button>
              </Link>
              <Button variant="ghost" onClick={handleLogout}>
                <LogOut className="h-5 w-5 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Products Grid */}
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Available Products</h1>
        
        {products.length === 0 ? (
          <div className="text-center py-12">
            <Package2 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No products available</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <Card key={product.productId} className="flex flex-col">
                <CardHeader>
                  <div className="aspect-square bg-gray-100 rounded-md mb-4 relative overflow-hidden">
                    {product.image ? (
                      <Image
                        src={product.image}
                        alt={product.productName}
                        fill
                        className="object-cover rounded-md"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        priority={false}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package2 className="h-20 w-20 text-gray-400" />
                      </div>
                    )}
                  </div>
                  <CardTitle className="text-lg">{product.productName}</CardTitle>
                  <CardDescription>{product.description || 'No description available'}</CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-2xl font-bold text-primary">
                        {formatCurrency(product.price)}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={product.availableQuantity > 10 ? 'default' : product.availableQuantity > 0 ? 'secondary' : 'destructive'}>
                        {product.availableQuantity > 0 ? `${product.availableQuantity} in stock` : 'Out of stock'}
                      </Badge>
                    </div>
                    {product.category && (
                      <Badge variant="outline">{product.category}</Badge>
                    )}
                  </div>
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full"
                    onClick={() => handleAddToCart(product)}
                    disabled={product.availableQuantity <= 0}
                  >
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    Add to Cart
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default function ShopPage() {
  return (
    <LazyLoadPage loadingText="Loading shop...">
      <ShopPageContent />
    </LazyLoadPage>
  );
}
