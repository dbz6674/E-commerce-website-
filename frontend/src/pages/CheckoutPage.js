import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Check } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import api, { formatPrice, formatApiError } from '@/lib/api';
import { toast } from 'sonner';

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(null);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: ''
  });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login?redirect=/checkout');
    }
    if (user && !form.name) {
      setForm(f => ({ ...f, name: user.name || '' }));
    }
  }, [user, authLoading, navigate, form.name]);

  if (authLoading) {
    return <div className="max-w-7xl mx-auto px-6 py-24 text-center text-muted-foreground">Loading...</div>;
  }

  if (!user) return null;

  if (items.length === 0 && !orderPlaced) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-24 text-center">
        <p className="text-lg text-muted-foreground mb-4">Your cart is empty</p>
        <Link to="/products" className="text-[#0066FF] hover:underline">Browse products</Link>
      </div>
    );
  }

  if (orderPlaced) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center" data-testid="order-confirmation">
        <div className="w-16 h-16 rounded-full bg-green-500/10 border border-green-500/30 flex items-center justify-center mx-auto mb-6">
          <Check className="h-8 w-8 text-green-500" />
        </div>
        <h1 className="text-2xl sm:text-3xl tracking-tight font-medium mb-3">Order Confirmed</h1>
        <p className="text-muted-foreground mb-2">Order ID: <span className="font-mono text-foreground">{orderPlaced.id?.slice(0, 8)}</span></p>
        <p className="text-muted-foreground mb-8">Payment: Cash on Delivery</p>
        <div className="flex gap-3 justify-center">
          <Link to="/orders">
            <Button className="bg-[#0066FF] text-white hover:bg-[#1A75FF] rounded-sm font-medium" data-testid="view-orders-btn">
              View Orders
            </Button>
          </Link>
          <Link to="/products">
            <Button variant="outline" className="rounded-sm" data-testid="continue-shopping-after-order-btn">
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.address || !form.city || !form.state || !form.pincode) {
      toast.error('Please fill all fields');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/orders', {
        items: items.map(i => ({ product_id: i.product_id, quantity: i.quantity })),
        shipping_address: form
      });
      setOrderPlaced(data);
      clearCart();
      toast.success('Order placed successfully!');
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
    } finally {
      setLoading(false);
    }
  };

  const shippingCost = total >= 5000 ? 0 : 99;

  return (
    <div className="max-w-7xl mx-auto px-6 py-12" data-testid="checkout-page">
      <Link to="/cart" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8">
        <ArrowLeft className="h-4 w-4" /> Back to cart
      </Link>
      <p className="text-xs tracking-[0.2em] uppercase font-mono text-[#0066FF] mb-2">Checkout</p>
      <h1 className="text-4xl sm:text-5xl tracking-tighter font-medium mb-10">Shipping Details</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-xs tracking-[0.15em] uppercase font-mono text-muted-foreground mb-1.5 block">Full Name</Label>
              <Input
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                data-testid="checkout-name-input"
                className="bg-card border-border/40 focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] rounded-sm"
              />
            </div>
            <div>
              <Label className="text-xs tracking-[0.15em] uppercase font-mono text-muted-foreground mb-1.5 block">Phone</Label>
              <Input
                value={form.phone}
                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                data-testid="checkout-phone-input"
                className="bg-card border-border/40 focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] rounded-sm"
              />
            </div>
          </div>
          <div>
            <Label className="text-xs tracking-[0.15em] uppercase font-mono text-muted-foreground mb-1.5 block">Address</Label>
            <Input
              value={form.address}
              onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
              data-testid="checkout-address-input"
              className="bg-card border-border/40 focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] rounded-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label className="text-xs tracking-[0.15em] uppercase font-mono text-muted-foreground mb-1.5 block">City</Label>
              <Input
                value={form.city}
                onChange={e => setForm(f => ({ ...f, city: e.target.value }))}
                data-testid="checkout-city-input"
                className="bg-card border-border/40 focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] rounded-sm"
              />
            </div>
            <div>
              <Label className="text-xs tracking-[0.15em] uppercase font-mono text-muted-foreground mb-1.5 block">State</Label>
              <Input
                value={form.state}
                onChange={e => setForm(f => ({ ...f, state: e.target.value }))}
                data-testid="checkout-state-input"
                className="bg-card border-border/40 focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] rounded-sm"
              />
            </div>
            <div>
              <Label className="text-xs tracking-[0.15em] uppercase font-mono text-muted-foreground mb-1.5 block">Pincode</Label>
              <Input
                value={form.pincode}
                onChange={e => setForm(f => ({ ...f, pincode: e.target.value }))}
                data-testid="checkout-pincode-input"
                className="bg-card border-border/40 focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] rounded-sm"
              />
            </div>
          </div>

          <div className="border border-border/40 p-4 rounded-sm mt-6">
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 rounded-full border-2 border-[#0066FF] flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-[#0066FF]" />
              </div>
              <span className="text-sm font-medium">Cash on Delivery</span>
            </div>
            <p className="text-xs text-muted-foreground ml-7 mt-1">Pay when your order arrives</p>
          </div>

          <Button
            type="submit"
            disabled={loading}
            data-testid="checkout-cod-submit"
            className="w-full sm:w-auto bg-[#0066FF] text-white hover:bg-[#1A75FF] hover:shadow-[0_0_15px_rgba(0,102,255,0.4)] rounded-sm font-medium h-11 px-8 transition-all duration-200 mt-4"
          >
            {loading ? 'Placing Order...' : 'Place Order (COD)'}
          </Button>
        </form>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="border border-border/40 p-6 sticky top-24" data-testid="checkout-summary">
            <h3 className="text-xs tracking-[0.2em] uppercase font-mono text-muted-foreground mb-6">Order Summary</h3>
            <div className="space-y-3 mb-6">
              {items.map(item => (
                <div key={item.product_id} className="flex justify-between text-sm">
                  <span className="text-muted-foreground truncate mr-2">{item.name} x{item.quantity}</span>
                  <span className="font-mono shrink-0">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-border/40 pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-mono">{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-mono">{shippingCost === 0 ? 'Free' : formatPrice(shippingCost)}</span>
              </div>
              <div className="flex justify-between font-medium pt-2 border-t border-border/40">
                <span>Total</span>
                <span className="font-mono text-[#0066FF]">{formatPrice(total + shippingCost)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
