import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, ShoppingCart, Users, IndianRupee, Plus, Pencil, Trash2, Download, Upload, ImageIcon } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import api, { formatPrice, formatApiError } from '@/lib/api';
import { toast } from 'sonner';

const statusColors = {
  confirmed: 'bg-blue-500/10 text-blue-500 border-blue-500/30',
  processing: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30',
  shipped: 'bg-purple-500/10 text-purple-500 border-purple-500/30',
  delivered: 'bg-green-500/10 text-green-500 border-green-500/30',
  cancelled: 'bg-red-500/10 text-red-500 border-red-500/30',
};

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="border border-border/40 p-6">
      <div className="flex items-center gap-3 mb-3">
        <Icon className="h-4 w-4 text-[#0066FF]" />
        <span className="text-xs tracking-[0.15em] uppercase font-mono text-muted-foreground">{label}</span>
      </div>
      <p className="text-2xl font-medium font-mono">{value}</p>
    </div>
  );
}

function ProductForm({ product, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price || '',
    category: product?.category || '',
    image_url: product?.image_url || '',
    stock: product?.stock ?? 100,
    featured: product?.featured || false,
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState(product?.image_url || '');

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB');
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const { data } = await api.post('/upload/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setForm(f => ({ ...f, image_url: data.image_url }));
      setImagePreview(data.image_url);
      toast.success('Image uploaded');
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail) || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.image_url) {
      toast.error('Please upload or provide an image');
      return;
    }
    setLoading(true);
    try {
      if (product) {
        await api.put(`/products/${product.id}`, { ...form, price: Number(form.price), stock: Number(form.stock) });
        toast.success('Product updated');
      } else {
        await api.post('/products', { ...form, price: Number(form.price), stock: Number(form.stock) });
        toast.success('Product created');
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label className="text-xs tracking-[0.15em] uppercase font-mono text-muted-foreground mb-1.5 block">Name</Label>
        <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required data-testid="admin-product-name" className="bg-card border-border/40 focus:border-[#0066FF] rounded-sm" />
      </div>
      <div>
        <Label className="text-xs tracking-[0.15em] uppercase font-mono text-muted-foreground mb-1.5 block">Description</Label>
        <textarea
          value={form.description}
          onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
          required
          rows={3}
          data-testid="admin-product-description"
          className="w-full bg-card border border-border/40 focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] rounded-sm px-3 py-2 text-sm resize-none outline-none"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="text-xs tracking-[0.15em] uppercase font-mono text-muted-foreground mb-1.5 block">Price (INR)</Label>
          <Input type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} required data-testid="admin-product-price" className="bg-card border-border/40 focus:border-[#0066FF] rounded-sm" />
        </div>
        <div>
          <Label className="text-xs tracking-[0.15em] uppercase font-mono text-muted-foreground mb-1.5 block">Stock</Label>
          <Input type="number" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} required data-testid="admin-product-stock" className="bg-card border-border/40 focus:border-[#0066FF] rounded-sm" />
        </div>
      </div>
      <div>
        <Label className="text-xs tracking-[0.15em] uppercase font-mono text-muted-foreground mb-1.5 block">Category</Label>
        <Input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} required data-testid="admin-product-category" className="bg-card border-border/40 focus:border-[#0066FF] rounded-sm" />
      </div>

      {/* Image Upload */}
      <div>
        <Label className="text-xs tracking-[0.15em] uppercase font-mono text-muted-foreground mb-1.5 block">Product Image</Label>
        <div className="space-y-3">
          {/* Upload button */}
          <label
            className={`flex items-center justify-center gap-2 border-2 border-dashed border-border/40 hover:border-[#0066FF]/50 rounded-sm p-4 cursor-pointer transition-colors duration-200 ${uploading ? 'opacity-50 pointer-events-none' : ''}`}
            data-testid="admin-product-image-upload"
          >
            <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            {uploading ? (
              <span className="text-sm text-muted-foreground">Uploading...</span>
            ) : (
              <>
                <Upload className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Click to upload image</span>
                <span className="text-xs text-muted-foreground/60 font-mono">(max 5MB)</span>
              </>
            )}
          </label>

          {/* Preview */}
          {imagePreview && (
            <div className="flex items-center gap-3 bg-muted/30 border border-border/40 p-2 rounded-sm">
              <img src={imagePreview} alt="Preview" className="w-12 h-12 object-cover border border-border/40" onError={(e) => { e.target.style.display = 'none'; }} />
              <span className="text-xs text-muted-foreground truncate flex-1 font-mono">{imagePreview.length > 50 ? '...' + imagePreview.slice(-50) : imagePreview}</span>
            </div>
          )}

          {/* Or use URL */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground font-mono">OR</span>
            <div className="flex-1 h-px bg-border/40" />
          </div>
          <Input
            value={form.image_url}
            onChange={e => { setForm(f => ({ ...f, image_url: e.target.value })); setImagePreview(e.target.value); }}
            placeholder="Paste image URL"
            data-testid="admin-product-image-url"
            className="bg-card border-border/40 focus:border-[#0066FF] rounded-sm text-xs"
          />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm cursor-pointer">
        <input type="checkbox" checked={form.featured} onChange={e => setForm(f => ({ ...f, featured: e.target.checked }))} className="accent-[#0066FF]" />
        Featured product
      </label>
      <Button type="submit" disabled={loading} data-testid="admin-product-save" className="w-full bg-[#0066FF] text-white hover:bg-[#1A75FF] rounded-sm font-medium h-10 transition-all duration-200">
        {loading ? 'Saving...' : product ? 'Update Product' : 'Create Product'}
      </Button>
    </form>
  );
}

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [editProduct, setEditProduct] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) {
      navigate('/');
    }
  }, [user, authLoading, navigate]);

  const loadData = useCallback(async () => {
    try {
      const [statsRes, productsRes, ordersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/products?limit=100'),
        api.get(`/orders/admin?limit=50${statusFilter ? `&status=${statusFilter}` : ''}`)
      ]);
      setStats(statsRes.data);
      setProducts(productsRes.data.products);
      setOrders(ordersRes.data.orders);
    } catch {}
  }, [statusFilter]);

  useEffect(() => {
    if (user?.role === 'admin') loadData();
  }, [user, loadData]);

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted');
      loadData();
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status: newStatus });
      toast.success('Order status updated');
      loadData();
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
    }
  };

  if (authLoading || !user || user.role !== 'admin') return null;

  return (
    <div className="max-w-7xl mx-auto px-6 py-12" data-testid="admin-page">
      <p className="text-xs tracking-[0.2em] uppercase font-mono text-[#0066FF] mb-2">Dashboard</p>
      <h1 className="text-4xl sm:text-5xl tracking-tighter font-medium mb-10">Admin Panel</h1>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-0 border border-border/40 mb-10" data-testid="admin-stats">
          <StatCard icon={Package} label="Products" value={stats.total_products} />
          <StatCard icon={ShoppingCart} label="Orders" value={stats.total_orders} />
          <StatCard icon={Users} label="Users" value={stats.total_users} />
          <StatCard icon={IndianRupee} label="Revenue" value={formatPrice(stats.total_revenue)} />
        </div>
      )}

      <Tabs defaultValue="products" className="w-full">
        <TabsList className="h-auto bg-transparent border border-border/40 rounded-sm p-1 mb-8">
          <TabsTrigger value="products" data-testid="admin-tab-products" className="rounded-sm data-[state=active]:bg-[#0066FF] data-[state=active]:text-white text-sm">
            Products
          </TabsTrigger>
          <TabsTrigger value="orders" data-testid="admin-tab-orders" className="rounded-sm data-[state=active]:bg-[#0066FF] data-[state=active]:text-white text-sm">
            Orders
          </TabsTrigger>
        </TabsList>

        <TabsContent value="products">
          <div className="flex justify-between items-center mb-6">
            <p className="text-sm text-muted-foreground">{products.length} products</p>
            <Button onClick={() => { setEditProduct(null); setShowForm(true); }} data-testid="admin-add-product-btn" className="bg-[#0066FF] text-white hover:bg-[#1A75FF] rounded-sm font-medium text-sm h-9">
              <Plus className="h-4 w-4 mr-1" /> Add Product
            </Button>
          </div>

          <div className="border border-border/40 divide-y divide-border/40" data-testid="admin-products-list">
            {products.map(p => (
              <div key={p.id} className="flex items-center gap-4 p-4 hover:bg-muted/30 transition-colors">
                <img src={p.image_url} alt={p.name} className="w-12 h-12 object-cover border border-border/40 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{p.name}</p>
                  <p className="text-xs text-muted-foreground font-mono">{p.category} &bull; Stock: {p.stock}</p>
                </div>
                <span className="font-mono text-sm text-[#0066FF] shrink-0">{formatPrice(p.price)}</span>
                <div className="flex gap-1 shrink-0">
                  <button onClick={() => { setEditProduct(p); setShowForm(true); }} className="p-2 hover:bg-muted rounded-sm transition-colors" data-testid={`admin-edit-${p.id}`}>
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => handleDeleteProduct(p.id)} className="p-2 hover:bg-red-500/10 hover:text-red-500 rounded-sm transition-colors" data-testid={`admin-delete-${p.id}`}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="orders">
          <div className="flex items-center justify-between gap-4 mb-6">
            <Select value={statusFilter} onValueChange={v => setStatusFilter(v === 'all' ? '' : v)}>
              <SelectTrigger className="w-48 bg-card border-border/40 rounded-sm" data-testid="admin-order-status-filter">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="shipped">Shipped</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            {orders.length > 0 && (
              <Button
                onClick={() => {
                  const headers = ['Order ID','Date','Status','Payment','Customer','Email','Phone','Address','City','State','Pincode','Products','Total (INR)'];
                  const rows = orders.map(o => {
                    const a = o.shipping_address || {};
                    return [
                      o.id, new Date(o.created_at).toLocaleDateString('en-IN'), o.status, o.payment_method || 'COD',
                      o.user_name, o.user_email, a.phone || '', a.address || '', a.city || '', a.state || '', a.pincode || '',
                      (o.items || []).map(i => `${i.name} x${i.quantity}`).join('; '), o.total
                    ];
                  });
                  const esc = v => { const s = String(v); return s.includes(',') || s.includes('"') ? `"${s.replace(/"/g,'""')}"` : s; };
                  const csv = [headers.map(esc).join(','), ...rows.map(r => r.map(esc).join(','))].join('\n');
                  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.download = `trendsmyshop-admin-orders-${new Date().toISOString().slice(0,10)}.csv`;
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  URL.revokeObjectURL(url);
                  toast.success('Admin orders CSV downloaded');
                }}
                variant="outline"
                data-testid="admin-download-orders-csv-btn"
                className="rounded-sm border-border/40 hover:border-[#0066FF] hover:text-[#0066FF] text-sm gap-2"
              >
                <Download className="h-4 w-4" /> Export CSV
              </Button>
            )}
          </div>

          <div className="border border-border/40 divide-y divide-border/40" data-testid="admin-orders-list">
            {orders.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground text-sm">No orders found</div>
            ) : orders.map(order => (
              <div key={order.id} className="p-4" data-testid={`admin-order-${order.id}`}>
                <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
                  <div>
                    <span className="font-mono text-sm">#{order.id?.slice(0, 8)}</span>
                    <span className="text-xs text-muted-foreground ml-3">{order.user_name} ({order.user_email})</span>
                  </div>
                  <span className="font-mono text-sm text-[#0066FF]">{formatPrice(order.total)}</span>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Badge className={`text-xs rounded-sm border ${statusColors[order.status] || ''}`}>
                    {order.status}
                  </Badge>
                  <Select value={order.status} onValueChange={v => handleStatusChange(order.id, v)}>
                    <SelectTrigger className="w-36 h-8 text-xs bg-card border-border/40 rounded-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="confirmed">Confirmed</SelectItem>
                      <SelectItem value="processing">Processing</SelectItem>
                      <SelectItem value="shipped">Shipped</SelectItem>
                      <SelectItem value="delivered">Delivered</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                  <span className="text-xs text-muted-foreground ml-auto">
                    {new Date(order.created_at).toLocaleDateString('en-IN')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="bg-background border-border/40 rounded-sm max-w-md">
          <DialogHeader>
            <DialogTitle className="tracking-tight">{editProduct ? 'Edit Product' : 'New Product'}</DialogTitle>
          </DialogHeader>
          <ProductForm product={editProduct} onClose={() => setShowForm(false)} onSaved={loadData} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
