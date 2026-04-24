import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import ProductCard from '@/components/ProductCard';
import api from '@/lib/api';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || '');
  const [page, setPage] = useState(1);

  useEffect(() => {
    api.get('/categories').then(res => setCategories(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (activeCategory) params.set('category', activeCategory);
    params.set('page', page);
    params.set('limit', 12);

    api.get(`/products?${params.toString()}`)
      .then(res => {
        setProducts(res.data.products);
        setTotal(res.data.total);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search, activeCategory, page]);

  const handleSearch = (e) => {
    e.preventDefault();
    const val = e.target.elements.search.value;
    setSearch(val);
    setPage(1);
    const params = new URLSearchParams(searchParams);
    if (val) params.set('search', val); else params.delete('search');
    setSearchParams(params);
  };

  const handleCategoryClick = (cat) => {
    const newCat = activeCategory === cat ? '' : cat;
    setActiveCategory(newCat);
    setPage(1);
    const params = new URLSearchParams(searchParams);
    if (newCat) params.set('category', newCat); else params.delete('category');
    setSearchParams(params);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12" data-testid="products-page">
      <div className="mb-10">
        <p className="text-xs tracking-[0.2em] uppercase font-mono text-[#0066FF] mb-2">Catalog</p>
        <h1 className="text-4xl sm:text-5xl tracking-tighter font-medium mb-6">All Products</h1>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-2 max-w-md mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              name="search"
              data-testid="product-search-input"
              placeholder="Search products..."
              defaultValue={search}
              className="pl-10 bg-card border-border/40 focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] rounded-sm"
            />
          </div>
          <button type="submit" data-testid="product-search-btn" className="bg-[#0066FF] text-white px-4 rounded-sm hover:bg-[#1A75FF] transition-colors duration-200 text-sm font-medium">
            Search
          </button>
        </form>

        {/* Categories */}
        <div className="flex flex-wrap gap-2" data-testid="category-filters">
          <button
            onClick={() => handleCategoryClick('')}
            className={`text-xs tracking-[0.15em] uppercase font-mono px-3 py-1.5 border rounded-sm transition-all duration-200 ${
              !activeCategory
                ? 'border-[#0066FF] text-[#0066FF] bg-[#0066FF]/10'
                : 'border-border/40 text-muted-foreground hover:border-foreground/30 hover:text-foreground'
            }`}
          >
            All
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => handleCategoryClick(cat)}
              data-testid={`category-filter-${cat.toLowerCase()}`}
              className={`text-xs tracking-[0.15em] uppercase font-mono px-3 py-1.5 border rounded-sm transition-all duration-200 ${
                activeCategory === cat
                  ? 'border-[#0066FF] text-[#0066FF] bg-[#0066FF]/10'
                  : 'border-border/40 text-muted-foreground hover:border-foreground/30 hover:text-foreground'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Active filters */}
        {(search || activeCategory) && (
          <div className="flex items-center gap-2 mt-4 text-sm text-muted-foreground">
            <span>{total} result{total !== 1 ? 's' : ''}</span>
            {search && (
              <span className="inline-flex items-center gap-1 bg-card border border-border/40 px-2 py-0.5 rounded-sm text-xs">
                "{search}"
                <button onClick={() => { setSearch(''); setSearchParams(prev => { prev.delete('search'); return prev; }); }}>
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="product-grid">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="border border-border/40 p-6 animate-pulse">
              <div className="aspect-square bg-muted rounded-sm mb-4" />
              <div className="h-4 bg-muted rounded w-3/4 mb-2" />
              <div className="h-3 bg-muted rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-24 text-muted-foreground">
          <p className="text-lg mb-2">No products found</p>
          <p className="text-sm">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="product-grid" data-testid="products-grid">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
