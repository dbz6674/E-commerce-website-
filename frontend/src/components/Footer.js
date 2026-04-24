import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-border/40 mt-auto" data-testid="site-footer">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-12">
          <div>
            <h4 className="font-[Outfit] text-sm font-bold tracking-tighter mb-4">TRENDSMYSHOP</h4>
            <p className="text-sm text-muted-foreground font-light leading-relaxed">
              Premium digital and electronic goods. Curated for the modern tech enthusiast.
            </p>
          </div>
          <div>
            <h4 className="text-xs tracking-[0.2em] uppercase font-mono text-muted-foreground mb-4">Shop</h4>
            <div className="space-y-2">
              <Link to="/products" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">All Products</Link>
              <Link to="/products?category=Wearables" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Wearables</Link>
              <Link to="/products?category=Audio" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Audio</Link>
              <Link to="/products?category=Software" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Software</Link>
            </div>
          </div>
          <div>
            <h4 className="text-xs tracking-[0.2em] uppercase font-mono text-muted-foreground mb-4">Support</h4>
            <div className="space-y-2">
              <Link to="/orders" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Track Order</Link>
              <span className="block text-sm text-muted-foreground">Returns & Refunds</span>
              <span className="block text-sm text-muted-foreground">Contact Us</span>
            </div>
          </div>
        </div>
        <div className="border-t border-border/40 pt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground font-mono">
            &copy; {new Date().getFullYear()} TRENDSMYSHOP. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground font-mono">
            Made in India
          </p>
        </div>
      </div>
    </footer>
  );
}
