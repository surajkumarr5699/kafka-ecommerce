'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { stockApi } from '@/lib/api/stockService';
import { InventoryItem, UpdateInventoryRequest } from '@/types';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { toast } from 'sonner';
import { Package, ArrowLeft, Plus, Edit, Trash2 } from 'lucide-react';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { formatCurrency } from '@/lib/utils';

export default function AdminInventoryPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  // Define a type for the form data that makes all fields required
  type InventoryFormData = {
    productId: string;
    productName: string;
    availableQuantity: number;
    price: number;
    description: string;
    image: string;
    category: string;
  };

  const [formData, setFormData] = useState<InventoryFormData>({
    productId: '',
    productName: '',
    availableQuantity: 0,
    price: 0,
    description: '',
    image: '',
    category: 'Uncategorized',
  });
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      router.push('/admin/login');
      return;
    }
    loadInventory();
  }, [isAuthenticated, user, router]);

  const loadInventory = async () => {
    try {
      const data = await stockApi.getAllInventory();
      setInventory(data);
    } catch (error) {
      toast.error('Failed to load inventory');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = (): { valid: boolean; errors: string[] } => {
    const errors: string[] = [];
    
    if (!formData.productId.trim()) {
      errors.push('Product ID is required');
    }
    
    if (!formData.productName.trim()) {
      errors.push('Product name is required');
    }
    
    if (isNaN(formData.availableQuantity) || formData.availableQuantity < 0) {
      errors.push('Available quantity must be a non-negative number');
    }
    
    
    if (isNaN(formData.price) || formData.price <= 0) {
      errors.push('Price must be a positive number');
    }
    
    return {
      valid: errors.length === 0,
      errors
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form
    const { valid, errors } = validateForm();
    if (!valid) {
      errors.forEach(error => toast.error(error));
      return;
    }
    
    try {
      // Prepare the data to send to the API
      // Let the backend handle totalQuantity calculation
      const productData = {
        ...formData,
        productId: formData.productId.trim(),
        productName: formData.productName.trim(),
        availableQuantity: Number(formData.availableQuantity),
        price: Number(formData.price),
        description: formData.description.trim(),
        image: formData.image.trim(),
        category: formData.category.trim() || 'Uncategorized'
      };

      if (editingItem) {
        await stockApi.updateInventory(editingItem.productId, productData);
        toast.success('Product updated successfully');
      } else {
        await stockApi.createInventory(productData);
        toast.success('Product added successfully');
      }
      
      setShowForm(false);
      setEditingItem(null);
      resetForm();
      loadInventory();
    } catch (error: any) {
      console.error('Error saving product:', error);
      
      // Check for specific error messages from the API
      const errorMessage = error.response?.data?.error || 
                          error.response?.data?.message || 
                          'Failed to save product. Please try again.';
      
      toast.error(errorMessage, {
        description: error.response?.data?.details || '',
        duration: 5000
      });
    }
  };

  const handleEdit = (item: InventoryItem) => {
    setEditingItem(item);
    setFormData({
      productId: item.productId,
      productName: item.productName,
      availableQuantity: item.availableQuantity,
      price: item.price,
      description: item.description ?? '',
      image: item.image ?? '',
      category: item.category ?? 'Uncategorized',
    });
    setShowForm(true);
  };

  const handleDelete = async (productId: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await stockApi.deleteInventory(productId);
      toast.success('Product deleted successfully');
      loadInventory();
    } catch (error) {
      toast.error('Failed to delete product');
    }
  };

  const resetForm = () => {
    setFormData({
      productId: '',
      productName: '',
      availableQuantity: 0,
      price: 0,
      description: '',
      image: '',
      category: 'Uncategorized',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <LoadingSpinner size={48} className="mx-auto" />
          <p className="text-lg font-medium">Loading inventory...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Package className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold">Inventory Management</span>
            </div>
            <div className="flex items-center space-x-4">
              <Button onClick={() => { resetForm(); setEditingItem(null); setShowForm(true); }}>
                <Plus className="h-4 w-4 mr-2" />
                Add Product
              </Button>
              <Link href="/admin/dashboard">
                <Button variant="outline">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {showForm && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>{editingItem ? 'Edit Product' : 'Add New Product'}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Product ID</label>
                    <Input
                      value={formData.productId}
                      onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
                      required
                      disabled={!!editingItem}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Product Name</label>
                    <Input
                      value={formData.productName}
                      onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Price</label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Available Quantity</label>
                    <Input
                      type="number"
                      value={formData.availableQuantity}
                      onChange={(e) => setFormData({ ...formData, availableQuantity: parseInt(e.target.value) })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Category</label>
                    <Input
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Image URL</label>
                    <Input
                      value={formData.image}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-2">Description</label>
                    <Input
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button type="submit">
                    {editingItem ? 'Update Product' : 'Add Product'}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingItem(null); resetForm(); }}>
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4">
          {inventory.map((item) => (
            <Card key={item.productId}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-20 h-20 bg-gray-100 rounded-md flex items-center justify-center flex-shrink-0">
                      {item.image ? (
                        <img src={item.image} alt={item.productName} className="object-cover w-full h-full rounded-md" />
                      ) : (
                        <Package className="h-10 w-10 text-gray-400" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{item.productName}</h3>
                      <p className="text-sm text-gray-600">{item.description || 'No description'}</p>
                      <div className="flex items-center space-x-2 mt-2">
                        <Badge variant={item.availableQuantity > 10 ? 'default' : item.availableQuantity > 0 ? 'secondary' : 'destructive'}>
                          {item.availableQuantity} in stock
                        </Badge>
                        {item.category && <Badge variant="outline">{item.category}</Badge>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Price</p>
                      <p className="font-bold text-lg">{formatCurrency(item.price)}</p>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="icon" onClick={() => handleEdit(item)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="destructive" size="icon" onClick={() => handleDelete(item.productId)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
