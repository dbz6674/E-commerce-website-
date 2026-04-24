import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, ShoppingCart, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/contexts/CartContext';
import api, { formatPrice } from '@/lib/api';
import { toast } from 'sonner';

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { addToCart } = useCart();

  useEffect(() => {
    api.get(`/products/${id}`)
      .then(res => setProduct(res.data))
      .catch(() => toast.error('Product not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setAdded(true);
    toast.success(`${product.name} added to cart`);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 animate-pulse">
          <div className="aspect-square bg-muted rounded-sm" />
          <div className="space-y-4">
            <div className="h-8 bg-muted rounded w-3/4" />
            <div className="h-6 bg-muted rounded w-1/4" />
            <div className="h-20 bg-muted rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-24 text-center">
        <p className="text-lg text-muted-foreground mb-4">Product not found</p>
        <Link to="/products" className="text-[#0066FF] hover:underline">Back to products</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12" data-testid="product-detail-page">
      <Link
        to="/products"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors duration-200 mb-8"
        data-testid="back-to-products-link"
      >
        <ArrowLeft className="h-4 w-4" /> Back to products
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
        {/* Image */}
        <div className="relative bg-white/5 dark:bg-white/5 border border-border/40 overflow-hidden group">
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full aspect-square object-cover group-hover:scale-105 transition-transform duration-500"
            data-testid="product-detail-image"
          />
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <Badge variant="outline" className="w-fit text-xs tracking-[0.15em] uppercase font-mono mb-4 rounded-sm">
            {product.category}
          </Badge>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl tracking-tight font-medium mb-4" data-testid="product-detail-name">
            {product.name}
          </h1>
          <p className="font-mono text-2xl sm:text-3xl text-[#0066FF] font-medium mb-6" data-testid="product-detail-price">
            {formatPrice(product.price)}
          </p>
          <p className="text-base text-muted-foreground font-light leading-relaxed mb-8" data-testid="product-detail-description">
            {product.description}
          </p>

          <div className="flex items-center gap-3 mb-3">
            <span className="text-xs tracking-[0.15em] uppercase font-mono text-muted-foreground">Stock:</span>
            <span className={`font-mono text-sm ${product.stock > 10 ? 'text-green-500' : product.stock > 0 ? 'text-yellow-500' : 'text-red-500'}`}>
              {product.stock > 10 ? 'In Stock' : product.stock > 0 ? `Only ${product.stock} left` : 'Out of Stock'}
            </span>
          </div>

          {/* Quantity + Add to Cart */}
          <div className="flex items-center gap-4 mt-4">
            <div className="flex items-center border border-border/40 rounded-sm">
              <button
                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                className="px-3 py-2 hover:bg-muted transition-colors duration-200"
                data-testid="quantity-decrease-btn"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="px-4 py-2 font-mono text-sm min-w-[3rem] text-center" data-testid="quantity-display">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                className="px-3 py-2 hover:bg-muted transition-colors duration-200"
                data-testid="quantity-increase-btn"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <Button
              onClick={handleAddToCart}
              disabled={product.stock === 0 || added}
              data-testid="add-to-cart-button"
              className={`flex-1 h-11 rounded-sm font-medium transition-all duration-200 ${
                added
                  ? 'bg-green-600 hover:bg-green-600 text-white'
                  : 'bg-[#0066FF] text-white hover:bg-[#1A75FF] hover:shadow-[0_0_15px_rgba(0,102,255,0.4)]'
              }`}
            >
              {added ? (
                <><Check className="mr-2 h-4 w-4" /> Added</>
              ) : (
                <><ShoppingCart className="mr-2 h-4 w-4" /> Add to Cart</>
              )}
            </Button>
          </div>

          {/* Meta */}
          <div className="mt-8 pt-8 border-t border-border/40 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Payment</span>
              <span className="font-mono">Cash on Delivery</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Delivery</span>
              <span className="font-mono">3-7 Business Days</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Returns</span>
              <span className="font-mono">30-Day Policy</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
