import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, PackageCheck, ShieldCheck, Truck } from 'lucide-react';
import { productService } from '../services/storeService';
import ProductCard from '../components/ProductCard';
import LoadingState from '../components/LoadingState';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function HomePage() {
  useDocumentTitle('Home');
  const [featured, setFeatured] = useState([]);
  const [latest, setLatest] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadHome() {
      try {
        setLoading(true);
        const [featuredRes, latestRes, categoriesRes] = await Promise.all([
          productService.list({ featured: 'true', limit: 4 }),
          productService.list({ sort: 'newest', limit: 8 }),
          productService.categories(),
        ]);
        if (!active) return;
        setFeatured(featuredRes.products || []);
        setLatest(latestRes.products || []);
        setCategories(categoriesRes.categories || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load store products.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHome();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-white border-b border-[#E7E5E0]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#9A4E28]">
                Seasonal Collection
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#18181B] leading-[1.15]">
                Thoughtful essentials for work, wardrobe, and home.
              </h1>
              <p className="text-base text-[#52525B] max-w-xl leading-relaxed">
                Explore durable everyday goods crafted with clean materials and honest pricing, delivered directly to your door with Cash on Delivery.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 rounded-md bg-[#18181B] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#27272A] transition-colors"
                >
                  Shop All Products
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/track-order"
                  className="inline-flex items-center rounded-md border border-[#E7E5E0] bg-white px-5 py-2.5 text-sm font-medium text-[#18181B] hover:bg-[#F3F1ED] transition-colors"
                >
                  Track an Order
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-[#E7E5E0] bg-[#F3F1ED]">
                <img
                  src="/images/hero-collection.jpg"
                  alt="NOVA STORE curated everyday essentials"
                  onError={(e) => {
                    e.currentTarget.src = '/images/placeholder.svg';
                  }}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-[#18181B]">Shop by Category</h2>
          <Link
            to="/products"
            className="text-sm font-medium text-[#9A4E28] hover:text-[#7F3E1E] inline-flex items-center gap-1"
          >
            View full catalog
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              to={`/products?category=${encodeURIComponent(cat.name)}`}
              className="group bg-white border border-[#E7E5E0] rounded-lg p-5 hover:border-[#18181B] transition-colors"
            >
              <p className="text-sm font-semibold text-[#18181B] group-hover:text-[#9A4E28] transition-colors">
                {cat.name}
              </p>
              <p className="mt-1 text-xs text-[#71717A]">
                {cat.count} {cat.count === 1 ? 'item' : 'items'}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {loading ? (
        <LoadingState message="Loading storefront collection..." />
      ) : error ? (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
            {error}
          </div>
        </div>
      ) : (
        <>
          {/* Featured Products */}
          {featured.length > 0 && (
            <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-lg font-semibold text-[#18181B]">Featured Products</h2>
                  <p className="text-sm text-[#71717A] mt-0.5">
                    Selected highlights from our current catalog.
                  </p>
                </div>
                <Link
                  to="/products"
                  className="text-sm font-medium text-[#18181B] hover:text-[#9A4E28]"
                >
                  Browse all
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {featured.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          )}

          {/* Latest Arrivals */}
          <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold text-[#18181B]">Latest Arrivals</h2>
                <p className="text-sm text-[#71717A] mt-0.5">
                  Recently added pieces ready to ship.
                </p>
              </div>
              <Link
                to="/products?sort=newest"
                className="text-sm font-medium text-[#18181B] hover:text-[#9A4E28]"
              >
                See all arrivals
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {latest.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        </>
      )}

      {/* Store Service Commitments */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-[#E7E5E0] pt-10">
          <div className="flex items-start gap-3">
            <Truck className="h-5 w-5 text-[#9A4E28] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-[#18181B]">Reliable Delivery</h3>
              <p className="text-xs text-[#71717A] mt-1">
                Orders are processed promptly with clear step-by-step tracking.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <PackageCheck className="h-5 w-5 text-[#9A4E28] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-[#18181B]">Cash on Delivery</h3>
              <p className="text-xs text-[#71717A] mt-1">
                Pay securely in person when your package arrives at your doorstep.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-[#9A4E28] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-[#18181B]">Verified Stock</h3>
              <p className="text-xs text-[#71717A] mt-1">
                Live inventory checks ensure every item ordered is ready for dispatch.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
