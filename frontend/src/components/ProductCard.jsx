import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import ProductImage from './ProductImage';
import { formatCurrency } from '../utils/formatters';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product, showViewButton = false }) {
  const { addToCart } = useCart();
  const inStock = product.stock > 0;

  return (
    <article className="group bg-white border border-[#E7E5E0] rounded-lg overflow-hidden flex flex-col transition-colors hover:border-[#D4D0C8]">
      <Link
        to={`/products/${product.id}`}
        className="relative aspect-[4/3] w-full bg-[#F3F1ED] overflow-hidden block"
      >
        <ProductImage
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {!inStock && (
          <span className="absolute top-3 left-3 rounded bg-[#18181B]/90 px-2 py-0.5 text-[11px] font-medium text-white">
            Out of Stock
          </span>
        )}
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 text-xs text-[#71717A]">
          <span>{product.category}</span>
          <span className={inStock ? 'text-emerald-700 font-medium' : 'text-rose-700 font-medium'}>
            {inStock ? `${product.stock} in stock` : 'Sold out'}
          </span>
        </div>

        <Link
          to={`/products/${product.id}`}
          className="mt-1.5 text-sm font-semibold text-[#18181B] hover:text-[#9A4E28] transition-colors line-clamp-1"
        >
          {product.name}
        </Link>

        <p className="mt-1 text-base font-semibold text-[#18181B]">
          {formatCurrency(product.price)}
        </p>

        <div className="mt-auto pt-4 flex items-center gap-2">
          <button
            type="button"
            disabled={!inStock}
            onClick={() => addToCart(product, 1)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md bg-[#18181B] px-3 py-2 text-xs font-medium text-white hover:bg-[#27272A] disabled:bg-stone-200 disabled:text-stone-500 disabled:cursor-not-allowed transition-colors"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {inStock ? 'Add to Cart' : 'Unavailable'}
          </button>

          {showViewButton && (
            <Link
              to={`/products/${product.id}`}
              className="inline-flex items-center justify-center rounded-md border border-[#E7E5E0] bg-white px-3 py-2 text-xs font-medium text-[#18181B] hover:bg-[#F3F1ED] transition-colors"
            >
              View
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
