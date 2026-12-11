import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Minus, Plus, ShoppingBag, Truck } from 'lucide-react';
import { productService } from '../services/storeService';
import { useCart } from '../context/CartContext';
import ProductImage from '../components/ProductImage';
import ProductCard from '../components/ProductCard';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { formatCurrency } from '../utils/formatters';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useDocumentTitle(product ? product.name : 'Product Details');

  useEffect(() => {
    let active = true;
    async function loadProduct() {
      try {
        setLoading(true);
        setError('');
        setQuantity(1);
        const data = await productService.getById(id);
        if (!active) return;
        setProduct(data.product);
        setRelatedProducts(data.relatedProducts || []);
      } catch (err) {
        if (active) setError(err.message || 'Product could not be loaded.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProduct();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <LoadingState message="Loading product details..." />;
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <EmptyState
          title="Product not found"
          description={error || 'The requested product is unavailable or may have been removed.'}
          actionLabel="Back to Catalog"
          actionTo="/products"
        />
      </div>
    );
  }

  const inStock = product.stock > 0;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-6 flex items-center gap-2 text-xs text-[#71717A]">
        <Link to="/products" className="inline-flex items-center gap-1 hover:text-[#18181B]">
          <ArrowLeft className="h-3.5 w-3.5" />
          Catalog
        </Link>
        <span>/</span>
        <Link
          to={`/products?category=${encodeURIComponent(product.category)}`}
          className="hover:text-[#18181B]"
        >
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-[#18181B] font-medium truncate">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 bg-white border border-[#E7E5E0] rounded-lg p-6 sm:p-8">
        {/* Image */}
        <div className="lg:col-span-6">
          <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#F3F1ED] border border-[#E7E5E0]">
            <ProductImage
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Details */}
        <div className="lg:col-span-6 flex flex-col">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#9A4E28]">
            {product.category}
          </span>
          <h1 className="mt-2 text-2xl sm:text-3xl font-semibold text-[#18181B]">
            {product.name}
          </h1>

          <div className="mt-4 flex items-center gap-4">
            <span className="text-2xl font-semibold text-[#18181B]">
              {formatCurrency(product.price)}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium border ${
                inStock
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}
            >
              {inStock ? (
                <>
                  <Check className="h-3 w-3" />
                  {product.stock} available in stock
                </>
              ) : (
                'Out of stock'
              )}
            </span>
          </div>

          <p className="mt-6 text-sm text-[#52525B] leading-relaxed">{product.description}</p>

          <div className="mt-8 border-t border-[#E7E5E0] pt-6 space-y-5">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-[#18181B]">Quantity</span>
              <div className="inline-flex items-center rounded-md border border-[#E7E5E0] bg-[#F9F8F6]">
                <button
                  type="button"
                  disabled={!inStock || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2 text-[#18181B] hover:bg-[#F3F1ED] disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-medium">{quantity}</span>
                <button
                  type="button"
                  disabled={!inStock || quantity >= product.stock}
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  aria-label="Increase quantity"
                  className="p-2 text-[#18181B] hover:bg-[#F3F1ED] disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={!inStock}
              onClick={() => addToCart(product, quantity)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-md bg-[#18181B] px-6 py-3 text-sm font-medium text-white hover:bg-[#27272A] disabled:bg-stone-200 disabled:text-stone-500 disabled:cursor-not-allowed transition-colors"
            >
              <ShoppingBag className="h-4 w-4" />
              {inStock ? 'Add to Cart' : 'Currently Out of Stock'}
            </button>

            <div className="flex items-center gap-2 text-xs text-[#71717A] pt-1">
              <Truck className="h-4 w-4 text-[#9A4E28]" />
              <span>Cash on Delivery available at checkout.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-14">
          <h2 className="text-lg font-semibold text-[#18181B] mb-6">Related Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
