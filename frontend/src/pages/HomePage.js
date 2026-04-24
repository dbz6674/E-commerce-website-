import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap, Shield, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ProductCard from '@/components/ProductCard';
import api from '@/lib/api';

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/products?featured=true&limit=4')
      .then(res => setFeatured(res.data.products))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div data-testid="home-page">
      {/* Hero */}
      <section className="relative overflow-hidden" data-testid="hero-section">
        <div className="absolute inset-0 bg-[#03040B]">
          <img
            src="https://images.pexels.com/photos/6727766/pexels-photo-6727766.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
            alt=""
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#03040B]/60 via-transparent to-[#03040B]" />
        </div>
        <div className="relative max-w-7xl mx-auto px-6 py-24 sm:py-32 lg:py-40">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.2em] uppercase font-mono text-[#0066FF] mb-4 animate-fade-in">
              Next-Gen Electronics
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl tracking-tighter font-medium text-white mb-6 animate-fade-in stagger-1" style={{ opacity: 0 }}>
              Technology that<br />defines tomorrow
            </h1>
            <p className="text-base text-[#A1A1AA] font-light leading-relaxed mb-8 max-w-lg animate-fade-in stagger-2" style={{ opacity: 0 }}>
              Curated collection of premium digital and electronic goods. From smartwatches to software licenses, discover what's next.
            </p>
            <div className="flex gap-3 animate-fade-in stagger-3" style={{ opacity: 0 }}>
              <Link to="/products">
                <Button
                  data-testid="hero-shop-now-btn"
                  className="bg-[#0066FF] text-white hover:bg-[#1A75FF] hover:shadow-[0_0_15px_rgba(0,102,255,0.4)] transition-all duration-200 rounded-sm font-medium px-6 h-11"
                >
                  Shop Now <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/products?category=Software">
                <Button
                  variant="outline"
                  data-testid="hero-digital-goods-btn"
                  className="bg-transparent border-white/20 hover:border-white/50 hover:bg-white/5 text-white transition-all duration-200 rounded-sm h-11"
                >
                  Digital Goods
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Marquee */}
      <div className="border-y border-white/10 dark:border-white/10 py-3 overflow-hidden bg-background">
        <div className="animate-marquee whitespace-nowrap flex">
          {[...Array(2)].map((_, i) => (
            <span key={i} className="text-xs tracking-[0.2em] uppercase font-mono text-muted-foreground mx-8">
              Free Shipping on Orders Above 5000 &nbsp;&bull;&nbsp; Cash on Delivery Available &nbsp;&bull;&nbsp; 30-Day Returns &nbsp;&bull;&nbsp; Premium Quality Guaranteed &nbsp;&bull;&nbsp; Secure Checkout &nbsp;&bull;&nbsp; 24/7 Support &nbsp;&bull;&nbsp;
            </span>
          ))}
        </div>
      </div>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-6 py-16 lg:py-24">
        <div className="flex items-end justify-between mb-12">
          <div>
            <p className="text-xs tracking-[0.2em] uppercase font-mono text-[#0066FF] mb-2">Featured</p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl tracking-tight font-medium">Top Picks</h2>
          </div>
          <Link to="/products" className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200 flex items-center gap-1">
            View All <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        {loading ? (
          <div className="product-grid">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="border border-border/40 p-6 animate-pulse">
                <div className="aspect-square bg-muted rounded-sm mb-4" />
                <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                <div className="h-3 bg-muted rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="product-grid" data-testid="featured-products-grid">
            {featured.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Value Props */}
      <section className="border-y border-border/40 bg-card/50">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3">
          {[
            { icon: Zap, title: "Fast Digital Delivery", desc: "Instant download for digital products" },
            { icon: Shield, title: "Secure Payments", desc: "Cash on Delivery available across India" },
            { icon: Truck, title: "Free Shipping", desc: "On all orders above Rs. 5,000" }
          ].map((item, i) => (
            <div
              key={i}
              className={`p-8 lg:p-12 flex gap-4 items-start ${i < 2 ? 'border-b md:border-b-0 md:border-r border-border/40' : ''}`}
            >
              <item.icon className="h-5 w-5 text-[#0066FF] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-medium mb-1">{item.title}</h3>
                <p className="text-sm text-muted-foreground font-light">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
