import { Link } from 'react-router-dom';
import { formatPrice } from '@/lib/api';

export default function ProductCard({ product }) {
  return (
    <Link
      to={`/products/${product.id}`}
      className="group border-r border-b border-border/40 block transition-colors duration-300 hover:bg-muted/30"
      data-testid={`product-card-${product.id}`}
    >
      <div className="relative overflow-hidden bg-white/5 dark:bg-white/5">
        <img
          src={product.image_url}
          alt={product.name}
          className="w-full aspect-square object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {product.featured && (
          <span className="absolute top-3 left-3 text-[10px] tracking-[0.2em] uppercase font-mono bg-[#0066FF] text-white px-2 py-0.5">
            Featured
          </span>
        )}
      </div>
      <div className="p-4 lg:p-6">
        <span className="text-[10px] tracking-[0.2em] uppercase font-mono text-muted-foreground">
          {product.category}
        </span>
        <h3 className="text-sm sm:text-base font-medium mt-1 mb-2 group-hover:text-[#0066FF] transition-colors duration-200 truncate">
          {product.name}
        </h3>
        <p className="font-mono text-sm text-[#0066FF] font-medium" data-testid={`product-price-${product.id}`}>
          {formatPrice(product.price)}
        </p>
      </div>
    </Link>
  );
}
