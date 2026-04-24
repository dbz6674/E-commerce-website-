import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Sun, Moon, Menu, X, User, LogOut, Package, Shield } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetDescription } from '@/components/ui/sheet';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { useTheme } from '@/contexts/ThemeContext';
import { formatPrice } from '@/lib/api';

export default function Header() {
  const { user, logout } = useAuth();
  const { items, itemCount, total, removeFromCart } = useCart();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-background/60 dark:bg-[#03040B]/60 border-b border-border/40 dark:border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.06)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.12)]" data-testid="site-header">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="font-[Outfit] text-lg font-bold tracking-tighter hover:text-[#0066FF] transition-colors duration-200" data-testid="site-logo">
          TRENDSMYSHOP
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          <Link to="/products" className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200" data-testid="nav-products">
            Products
          </Link>
          {user && (
            <Link to="/orders" className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200" data-testid="nav-orders">
              Orders
            </Link>
          )}
          {user?.role === 'admin' && (
            <Link to="/admin" className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200" data-testid="nav-admin">
              Admin
            </Link>
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            data-testid="theme-toggle-button"
            className="p-2 hover:bg-muted rounded-sm transition-colors duration-200"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Cart Sheet */}
          <Sheet>
            <SheetTrigger asChild>
              <button className="relative p-2 hover:bg-muted rounded-sm transition-colors duration-200" data-testid="cart-sheet-trigger">
                <ShoppingCart className="h-4 w-4" />
                {itemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#0066FF] text-white text-[10px] font-mono flex items-center justify-center rounded-full" data-testid="cart-count-badge">
                    {itemCount}
                  </span>
                )}
              </button>
            </SheetTrigger>
            <SheetContent className="bg-background dark:bg-[#0A0D14]/95 dark:backdrop-blur-xl dark:border-l dark:border-white/10 w-full sm:max-w-sm">
              <SheetHeader>
                <SheetTitle className="tracking-tight">Cart ({itemCount})</SheetTitle>
                <SheetDescription className="text-sm text-muted-foreground">Your shopping cart items</SheetDescription>
              </SheetHeader>
              <div className="mt-6 flex-1 overflow-y-auto" data-testid="cart-sheet-items">
                {items.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-12">Cart is empty</p>
                ) : (
                  <div className="space-y-4">
                    {items.map(item => (
                      <div key={item.product_id} className="flex gap-3">
                        <img src={item.image_url} alt={item.name} className="w-14 h-14 object-cover border border-border/40" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{item.name}</p>
                          <p className="text-xs text-muted-foreground font-mono">x{item.quantity}</p>
                          <p className="text-sm font-mono text-[#0066FF]">{formatPrice(item.price * item.quantity)}</p>
                        </div>
                        <button onClick={() => removeFromCart(item.product_id)} className="text-muted-foreground hover:text-destructive p-1 shrink-0">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {items.length > 0 && (
                <div className="border-t border-border/40 pt-4 mt-4 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total</span>
                    <span className="font-mono font-medium text-[#0066FF]">{formatPrice(total)}</span>
                  </div>
                  <Link to="/cart" className="block">
                    <Button data-testid="cart-sheet-view-cart" className="w-full bg-[#0066FF] text-white hover:bg-[#1A75FF] rounded-sm font-medium h-10 transition-all duration-200">
                      View Cart
                    </Button>
                  </Link>
                </div>
              )}
            </SheetContent>
          </Sheet>

          {/* Auth */}
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="p-2 hover:bg-muted rounded-sm transition-colors duration-200" data-testid="user-menu-trigger">
                  <User className="h-4 w-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 bg-popover border-border/40 rounded-sm">
                <div className="px-2 py-1.5">
                  <p className="text-sm font-medium truncate">{user.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/orders')} className="text-sm cursor-pointer">
                  <Package className="h-3.5 w-3.5 mr-2" /> Orders
                </DropdownMenuItem>
                {user.role === 'admin' && (
                  <DropdownMenuItem onClick={() => navigate('/admin')} className="text-sm cursor-pointer">
                    <Shield className="h-3.5 w-3.5 mr-2" /> Admin
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-sm cursor-pointer text-destructive" data-testid="user-logout-btn">
                  <LogOut className="h-3.5 w-3.5 mr-2" /> Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link to="/login">
              <Button variant="outline" size="sm" data-testid="nav-login-btn" className="rounded-sm text-sm border-border/40 hover:border-foreground/30 hover:bg-muted">
                Sign In
              </Button>
            </Link>
          )}

          {/* Mobile Menu */}
          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 hover:bg-muted rounded-sm transition-colors" data-testid="mobile-menu-toggle">
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <nav className="md:hidden border-t border-border/40 bg-background/95 backdrop-blur-xl p-4 space-y-2" data-testid="mobile-nav">
          <Link to="/products" onClick={() => setMobileOpen(false)} className="block py-2 text-sm text-muted-foreground hover:text-foreground">Products</Link>
          {user && <Link to="/orders" onClick={() => setMobileOpen(false)} className="block py-2 text-sm text-muted-foreground hover:text-foreground">Orders</Link>}
          {user?.role === 'admin' && <Link to="/admin" onClick={() => setMobileOpen(false)} className="block py-2 text-sm text-muted-foreground hover:text-foreground">Admin</Link>}
        </nav>
      )}
    </header>
  );
}
