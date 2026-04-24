import { Link } from 'react-router-dom';
import { Trash2, Minus, Plus, ArrowRight, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { formatPrice } from '@/lib/api';

export default function CartPage() {
  const { items, removeFromCart, updateQuantity, total, itemCount } = useCart();
  const { user } = useAuth();

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-24 text-center" data-testid="cart-empty">
        <ShoppingCart className="h-16 w-16 mx-auto text-muted-foreground/30 mb-6" />
        <h1 className="text-2xl sm:text-3xl tracking-tight font-medium mb-3">Your cart is empty</h1>
        <p className="text-muted-foreground mb-8">Looks like you haven't added anything yet.</p>
        <Link to="/products">
          <Button data-testid="continue-shopping-btn" className="bg-[#0066FF] text-white hover:bg-[#1A75FF] rounded-sm font-medium px-6 h-11">
            Browse Products
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12" data-testid="cart-page">
      <p className="text-xs tracking-[0.2em] uppercase font-mono text-[#0066FF] mb-2">Shopping Cart</p>
      <h1 className="text-4xl sm:text-5xl tracking-tighter font-medium mb-10">
        Cart <span className="text-muted-foreground font-light">({itemCount})</span>
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Items */}
        <div className="lg:col-span-2 space-y-0">
          {items.map((item, i) => (
            <div
              key={item.product_id}
              className={`flex gap-4 sm:gap-6 py-6 ${i > 0 ? 'border-t border-border/40' : ''}`}
              data-testid={`cart-item-${item.product_id}`}
            >
              <Link to={`/products/${item.product_id}`} className="shrink-0">
                <div className="w-20 h-20 sm:w-24 sm:h-24 bg-white/5 border border-border/40 overflow-hidden">
                  <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                </div>
              </Link>
              <div className="flex-1 min-w-0">
                <Link to={`/products/${item.product_id}`} className="hover:text-[#0066FF] transition-colors duration-200">
                  <h3 className="font-medium text-sm sm:text-base truncate">{item.name}</h3>
                </Link>
                <p className="font-mono text-sm text-[#0066FF] mt-1">{formatPrice(item.price)}</p>
                <div className="flex items-center gap-3 mt-3">
                  <div className="flex items-center border border-border/40 rounded-sm">
                    <button
                      onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                      className="px-2 py-1 hover:bg-muted transition-colors"
                      data-testid={`cart-decrease-${item.product_id}`}
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="px-3 py-1 font-mono text-xs">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                      className="px-2 py-1 hover:bg-muted transition-colors"
                      data-testid={`cart-increase-${item.product_id}`}
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.product_id)}
                    className="text-muted-foreground hover:text-destructive transition-colors"
                    data-testid={`cart-remove-${item.product_id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="font-mono text-sm font-medium shrink-0">
                {formatPrice(item.price * item.quantity)}
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="border border-border/40 p-6 sticky top-24" data-testid="cart-summary">
            <h3 className="text-xs tracking-[0.2em] uppercase font-mono text-muted-foreground mb-6">Order Summary</h3>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-mono">{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-mono">{total >= 5000 ? 'Free' : formatPrice(99)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Payment</span>
                <span className="font-mono">COD</span>
              </div>
            </div>
            <div className="border-t border-border/40 pt-4 mb-6">
              <div className="flex justify-between">
                <span className="font-medium">Total</span>
                <span className="font-mono text-lg font-medium text-[#0066FF]" data-testid="cart-total">
                  {formatPrice(total + (total >= 5000 ? 0 : 99))}
                </span>
              </div>
            </div>
            <Link to={user ? "/checkout" : "/login?redirect=/checkout"}>
              <Button
                data-testid="proceed-to-checkout-btn"
                className="w-full bg-[#0066FF] text-white hover:bg-[#1A75FF] hover:shadow-[0_0_15px_rgba(0,102,255,0.4)] rounded-sm font-medium h-11 transition-all duration-200"
              >
                {user ? 'Proceed to Checkout' : 'Login to Checkout'} <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
