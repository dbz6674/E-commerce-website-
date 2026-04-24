import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Check, Banknote, MapPin, User, Phone, Truck } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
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
        <p className="text-muted-foreground mb-1">Order ID: <span className="font-mono text-foreground">{orderPlaced.id?.slice(0, 8)}</span></p>
        <p className="text-muted-foreground mb-2">Payment: <span className="font-mono text-foreground">Cash on Delivery</span></p>
        <p className="font-mono text-xl text-[#0066FF] font-medium mb-8">{formatPrice(orderPlaced.total)}</p>

        {/* Customer Details Recap */}
        <div className="border border-border/40 p-6 text-left mb-8 max-w-sm mx-auto">
          <h3 className="text-xs tracking-[0.2em] uppercase font-mono text-muted-foreground mb-4">Delivery Details</h3>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <User className="h-3.5 w-3.5 text-muted-foreground" />
              <span>{orderPlaced.shipping_address?.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="font-mono">{orderPlaced.shipping_address?.phone}</span>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="h-3.5 w-3.5 text-muted-foreground mt-0.5" />
              <span>{orderPlaced.shipping_address?.address}, {orderPlaced.shipping_address?.city}, {orderPlaced.shipping_address?.state} - {orderPlaced.shipping_address?.pincode}</span>
            </div>
          </div>
        </div>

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
      toast.error('Please fill all shipping details');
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
  const grandTotal = total + shippingCost;

  return (
    <div className="max-w-7xl mx-auto px-6 py-12" data-testid="checkout-page">
      <Link to="/cart" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8">
        <ArrowLeft className="h-4 w-4" /> Back to cart
      </Link>
      <p className="text-xs tracking-[0.2em] uppercase font-mono text-[#0066FF] mb-2">Checkout</p>
      <h1 className="text-4xl sm:text-5xl tracking-tighter font-medium mb-10">Complete Your Order</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left Column: Customer Details + Payment */}
        <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-8">

          {/* Section 1: Customer Details */}
          <div className="border border-border/40 p-6" data-testid="checkout-customer-section">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-full bg-[#0066FF]/10 border border-[#0066FF]/30 flex items-center justify-center">
                <span className="text-xs font-mono text-[#0066FF] font-bold">1</span>
              </div>
              <h2 className="text-lg font-medium tracking-tight">Customer Details</h2>
            </div>

            {/* Logged-in user info */}
            <div className="bg-muted/30 border border-border/40 p-3 rounded-sm mb-5 flex items-center gap-3">
              <User className="h-4 w-4 text-muted-foreground" />
              <div className="text-sm">
                <span className="font-medium">{user.name}</span>
                <span className="text-muted-foreground ml-2 font-mono text-xs">{user.email}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-xs tracking-[0.15em] uppercase font-mono text-muted-foreground mb-1.5 block">Full Name</Label>
                <Input
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  data-testid="checkout-name-input"
                  placeholder="Delivery contact name"
                  className="bg-card border-border/40 focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] rounded-sm"
                />
              </div>
              <div>
                <Label className="text-xs tracking-[0.15em] uppercase font-mono text-muted-foreground mb-1.5 block">Phone Number</Label>
                <Input
                  value={form.phone}
                  onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                  data-testid="checkout-phone-input"
                  placeholder="+91 98765 43210"
                  className="bg-card border-border/40 focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] rounded-sm"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Shipping Address */}
          <div className="border border-border/40 p-6" data-testid="checkout-shipping-section">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-full bg-[#0066FF]/10 border border-[#0066FF]/30 flex items-center justify-center">
                <span className="text-xs font-mono text-[#0066FF] font-bold">2</span>
              </div>
              <h2 className="text-lg font-medium tracking-tight">Shipping Address</h2>
            </div>
            <div className="space-y-4">
              <div>
                <Label className="text-xs tracking-[0.15em] uppercase font-mono text-muted-foreground mb-1.5 block">Street Address</Label>
                <Input
                  value={form.address}
                  onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                  data-testid="checkout-address-input"
                  placeholder="House no, Street, Landmark"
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
                    placeholder="Mumbai"
                    className="bg-card border-border/40 focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] rounded-sm"
                  />
                </div>
                <div>
                  <Label className="text-xs tracking-[0.15em] uppercase font-mono text-muted-foreground mb-1.5 block">State</Label>
                  <Input
                    value={form.state}
                    onChange={e => setForm(f => ({ ...f, state: e.target.value }))}
                    data-testid="checkout-state-input"
                    placeholder="Maharashtra"
                    className="bg-card border-border/40 focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] rounded-sm"
                  />
                </div>
                <div>
                  <Label className="text-xs tracking-[0.15em] uppercase font-mono text-muted-foreground mb-1.5 block">Pincode</Label>
                  <Input
                    value={form.pincode}
                    onChange={e => setForm(f => ({ ...f, pincode: e.target.value }))}
                    data-testid="checkout-pincode-input"
                    placeholder="400001"
                    className="bg-card border-border/40 focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] rounded-sm"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Payment Method */}
          <div className="border border-border/40 p-6" data-testid="checkout-payment-section">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-full bg-[#0066FF]/10 border border-[#0066FF]/30 flex items-center justify-center">
                <span className="text-xs font-mono text-[#0066FF] font-bold">3</span>
              </div>
              <h2 className="text-lg font-medium tracking-tight">Payment Method</h2>
            </div>

            {/* COD Option - Selected */}
            <div className="border-2 border-[#0066FF] bg-[#0066FF]/5 p-4 rounded-sm" data-testid="checkout-cod-option">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full border-2 border-[#0066FF] flex items-center justify-center">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#0066FF]" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Banknote className="h-5 w-5 text-[#0066FF]" />
                    <span className="font-medium">Cash on Delivery</span>
                  </div>
                </div>
                <span className="text-xs tracking-[0.15em] uppercase font-mono text-[#0066FF] bg-[#0066FF]/10 px-2 py-0.5 rounded-sm">Selected</span>
              </div>
              <p className="text-sm text-muted-foreground ml-8 mt-2">Pay with cash when your order is delivered to your doorstep. No advance payment required.</p>
            </div>

            {/* Disabled option for future */}
            <div className="border border-border/40 p-4 rounded-sm mt-3 opacity-40 cursor-not-allowed">
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full border-2 border-border/40" />
                <span className="text-sm text-muted-foreground">UPI / Card Payment</span>
                <span className="text-[10px] tracking-[0.15em] uppercase font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded-sm ml-auto">Coming Soon</span>
              </div>
            </div>
          </div>

          {/* Place Order Button */}
          <Button
            type="submit"
            disabled={loading}
            data-testid="checkout-cod-submit"
            className="w-full bg-[#0066FF] text-white hover:bg-[#1A75FF] hover:shadow-[0_0_15px_rgba(0,102,255,0.4)] rounded-sm font-medium h-12 text-base transition-all duration-200"
          >
            {loading ? 'Placing Order...' : `Place Order  -  ${formatPrice(grandTotal)} (COD)`}
          </Button>
        </form>

        {/* Right Column: Order Summary */}
        <div className="lg:col-span-1">
          <div className="border border-border/40 p-6 sticky top-24" data-testid="checkout-summary">
            <h3 className="text-xs tracking-[0.2em] uppercase font-mono text-muted-foreground mb-6">Order Summary</h3>

            {/* Items */}
            <div className="space-y-4 mb-6">
              {items.map(item => (
                <div key={item.product_id} className="flex gap-3">
                  <img src={item.image_url} alt={item.name} className="w-14 h-14 object-cover border border-border/40 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.name}</p>
                    <p className="text-xs text-muted-foreground font-mono">Qty: {item.quantity}</p>
                  </div>
                  <span className="font-mono text-sm shrink-0">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <Separator className="mb-4" />

            {/* Totals */}
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                <span className="font-mono">{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-mono">{shippingCost === 0 ? <span className="text-green-500">Free</span> : formatPrice(shippingCost)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Payment</span>
                <span className="font-mono flex items-center gap-1"><Banknote className="h-3 w-3" /> COD</span>
              </div>
            </div>

            <Separator className="mb-4" />

            <div className="flex justify-between items-center">
              <span className="font-medium text-base">Total</span>
              <span className="font-mono text-xl font-medium text-[#0066FF]" data-testid="checkout-total">
                {formatPrice(grandTotal)}
              </span>
            </div>

            {/* Delivery estimate */}
            <div className="mt-6 bg-muted/30 border border-border/40 p-3 rounded-sm flex items-center gap-2">
              <Truck className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Estimated delivery: 3-7 business days</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
