import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { productService } from '../services/storeService';
import ProductCard from '../components/ProductCard';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const CATEGORIES = ['All', 'Electronics', 'Fashion', 'Accessories', 'Home & Living'];

export default function CatalogPage() {
  useDocumentTitle('Product Catalog');
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSearch = searchParams.get('search') || '';
  const initialCategory = searchParams.get('category') || 'All';
  const initialSort = searchParams.get('sort') || 'newest';

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState(initialSort);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Keep local state in sync when navigating from header search or footer category links
  useEffect(() => {
    setSearchInput(searchParams.get('search') || '');
    setCategory(searchParams.get('category') || 'All');
    setSort(searchParams.get('sort') || 'newest');
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    async function fetchProducts() {
      try {
        setLoading(true);
        setError('');
        const activeSearch = searchParams.get('search') || '';
        const activeCategory = searchParams.get('category') || 'All';
        const activeSort = searchParams.get('sort') || 'newest';

        const data = await productService.list({
          search: activeSearch,
          category: activeCategory,
          sort: activeSort,
        });
        if (active) setProducts(data.products || []);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load products.');
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchProducts();
    return () => {
      active = false;
    };
  }, [searchParams]);

  const updateParams = (next) => {
    const merged = new URLSearchParams(searchParams);
    Object.entries(next).forEach(([key, value]) => {
      if (!value || value === 'All') {
        merged.delete(key);
      } else {
        merged.set(key, value);
      }
    });
    setSearchParams(merged);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParams({ search: searchInput.trim() });
  };

  const handleReset = () => {
    setSearchInput('');
    setCategory('All');
    setSort('newest');
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="border-b border-[#E7E5E0] pb-6 mb-8">
        <h1 className="text-2xl font-semibold text-[#18181B]">Product Catalog</h1>
        <p className="mt-1 text-sm text-[#71717A]">
          Browse our full collection, filter by category, or sort by price.
        </p>
      </div>

      {/* Filters & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = category.toLowerCase() === cat.toLowerCase();
            return (
              <button
                key={cat}
                type="button"
                onClick={() => updateParams({ category: cat })}
                className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#18181B] text-white'
                    : 'bg-white border border-[#E7E5E0] text-[#52525B] hover:border-[#18181B] hover:text-[#18181B]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                if (e.target.value === '' && searchParams.get('search')) {
                  updateParams({ search: '' });
                }
              }}
              placeholder="Search by product name..."
              className="w-full sm:w-64 rounded-md border border-[#E7E5E0] bg-white py-2 pl-9 pr-3 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#18181B] focus:outline-none"
            />
          </form>

          <div className="relative flex items-center">
            <SlidersHorizontal className="pointer-events-none absolute left-3 h-4 w-4 text-[#71717A]" />
            <select
              value={sort}
              onChange={(e) => updateParams({ sort: e.target.value })}
              aria-label="Sort products"
              className="w-full sm:w-48 rounded-md border border-[#E7E5E0] bg-white py-2 pl-9 pr-8 text-sm text-[#18181B] focus:border-[#18181B] focus:outline-none"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <LoadingState message="Loading products..." />
      ) : error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
          {error}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching products found"
          description="Try clearing your search query or selecting a different category."
          actionLabel="Reset Filters"
          onAction={handleReset}
        />
      ) : (
        <>
          <p className="text-xs text-[#71717A] mb-4">
            Showing {products.length} {products.length === 1 ? 'product' : 'products'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} showViewButton />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
