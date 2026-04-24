import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, Clock, Download, FileSpreadsheet } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import api, { formatPrice } from '@/lib/api';
import { toast } from 'sonner';

const statusColors = {
  confirmed: 'bg-blue-500/10 text-blue-500 border-blue-500/30',
  processing: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30',
  shipped: 'bg-purple-500/10 text-purple-500 border-purple-500/30',
  delivered: 'bg-green-500/10 text-green-500 border-green-500/30',
  cancelled: 'bg-red-500/10 text-red-500 border-red-500/30',
};

function downloadCSV(orders, filename) {
  const headers = [
    'Order ID',
    'Date',
    'Status',
    'Payment Method',
    'Product Name',
    'Product Price (INR)',
    'Quantity',
    'Line Total (INR)',
    'Order Total (INR)',
    'Customer Name',
    'Customer Email',
    'Phone',
    'Address',
    'City',
    'State',
    'Pincode'
  ];

  const rows = [];
  orders.forEach(order => {
    const addr = order.shipping_address || {};
    const date = new Date(order.created_at).toLocaleDateString('en-IN', {
      day: '2-digit', month: '2-digit', year: 'numeric'
    });

    if (order.items && order.items.length > 0) {
      order.items.forEach(item => {
        rows.push([
          order.id || '',
          date,
          order.status || '',
          order.payment_method || 'COD',
          item.name || '',
          item.price || 0,
          item.quantity || 0,
          (item.price || 0) * (item.quantity || 0),
          order.total || 0,
          addr.name || order.user_name || '',
          order.user_email || '',
          addr.phone || '',
          addr.address || '',
          addr.city || '',
          addr.state || '',
          addr.pincode || ''
        ]);
      });
    } else {
      rows.push([
        order.id || '',
        date,
        order.status || '',
        order.payment_method || 'COD',
        '', 0, 0, 0,
        order.total || 0,
        addr.name || order.user_name || '',
        order.user_email || '',
        addr.phone || '',
        addr.address || '',
        addr.city || '',
        addr.state || '',
        addr.pincode || ''
      ]);
    }
  });

  const escapeCSV = (val) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvContent = [
    headers.map(escapeCSV).join(','),
    ...rows.map(row => row.map(escapeCSV).join(','))
  ].join('\n');

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function OrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login?redirect=/orders');
      return;
    }
    if (user) {
      api.get('/orders')
        .then(res => setOrders(res.data))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [user, authLoading, navigate]);

  const handleDownloadCSV = () => {
    if (orders.length === 0) {
      toast.error('No orders to export');
      return;
    }
    const date = new Date().toISOString().slice(0, 10);
    downloadCSV(orders, `trendsmyshop-orders-${date}.csv`);
    toast.success('CSV downloaded successfully');
  };

  if (authLoading || loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="space-y-4 animate-pulse">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="border border-border/40 p-6 h-24" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12" data-testid="orders-page">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase font-mono text-[#0066FF] mb-2">My Account</p>
          <h1 className="text-4xl sm:text-5xl tracking-tighter font-medium">Orders</h1>
        </div>
        {orders.length > 0 && (
          <Button
            onClick={handleDownloadCSV}
            variant="outline"
            data-testid="download-orders-csv-btn"
            className="rounded-sm border-border/40 hover:border-[#0066FF] hover:text-[#0066FF] transition-all duration-200 text-sm gap-2"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        )}
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-24 text-muted-foreground" data-testid="no-orders">
          <Package className="h-16 w-16 mx-auto text-muted-foreground/30 mb-6" />
          <p className="text-lg mb-2">No orders yet</p>
          <p className="text-sm mb-6">Your order history will appear here</p>
          <Link to="/products" className="text-[#0066FF] hover:underline text-sm">Browse products</Link>
        </div>
      ) : (
        <div className="space-y-4" data-testid="orders-list">
          {orders.map(order => (
            <div key={order.id} className="border border-border/40 p-6" data-testid={`order-${order.id}`}>
              <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-mono text-sm">#{order.id?.slice(0, 8)}</span>
                    <Badge className={`text-xs rounded-sm border ${statusColors[order.status] || ''}`}>
                      {order.status}
                    </Badge>
                    <span className="text-xs font-mono text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-sm uppercase">COD</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-mono text-lg font-medium text-[#0066FF]">{formatPrice(order.total)}</p>
                </div>
              </div>

              {/* Order Items */}
              <div className="flex flex-wrap gap-3 mb-4">
                {order.items?.map((item, i) => (
                  <div key={i} className="flex items-center gap-2 bg-muted/50 px-2 py-1 rounded-sm">
                    <img src={item.image_url} alt={item.name} className="w-8 h-8 object-cover" />
                    <span className="text-xs">{item.name} x{item.quantity}</span>
                    <span className="text-xs font-mono text-muted-foreground">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              {/* Shipping Address */}
              {order.shipping_address && (
                <div className="text-xs text-muted-foreground border-t border-border/40 pt-3 flex items-start gap-2">
                  <FileSpreadsheet className="h-3 w-3 mt-0.5 shrink-0" />
                  <span>
                    {order.shipping_address.name} | {order.shipping_address.phone} | {order.shipping_address.address}, {order.shipping_address.city}, {order.shipping_address.state} - {order.shipping_address.pincode}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
