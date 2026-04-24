import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import api, { formatPrice } from '@/lib/api';

const statusColors = {
  confirmed: 'bg-blue-500/10 text-blue-500 border-blue-500/30',
  processing: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30',
  shipped: 'bg-purple-500/10 text-purple-500 border-purple-500/30',
  delivered: 'bg-green-500/10 text-green-500 border-green-500/30',
  cancelled: 'bg-red-500/10 text-red-500 border-red-500/30',
};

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
      <p className="text-xs tracking-[0.2em] uppercase font-mono text-[#0066FF] mb-2">My Account</p>
      <h1 className="text-4xl sm:text-5xl tracking-tighter font-medium mb-10">Orders</h1>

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
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-mono text-lg font-medium text-[#0066FF]">{formatPrice(order.total)}</p>
                  <p className="text-xs text-muted-foreground font-mono uppercase">COD</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                {order.items?.map((item, i) => (
                  <div key={i} className="flex items-center gap-2 bg-muted/50 px-2 py-1 rounded-sm">
                    <img src={item.image_url} alt={item.name} className="w-8 h-8 object-cover" />
                    <span className="text-xs">{item.name} x{item.quantity}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
