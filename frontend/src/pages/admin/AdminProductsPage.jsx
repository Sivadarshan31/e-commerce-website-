import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { productService } from '../../services/storeService';
import ProductImage from '../../components/ProductImage';
import LoadingState from '../../components/LoadingState';
import { formatCurrency } from '../../utils/formatters';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

const CATEGORY_OPTIONS = ['Electronics', 'Fashion', 'Accessories', 'Home & Living'];

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  category: 'Electronics',
  image: '',
  stock: '',
  isFeatured: false,
};

export default function AdminProductsPage() {
  useDocumentTitle('Admin — Products');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await productService.list({ sort: 'newest' });
      setProducts(data.products || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCategory =
        categoryFilter === 'All' || p.category.toLowerCase() === categoryFilter.toLowerCase();
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [products, searchQuery, categoryFilter]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      category: product.category,
      image: product.image,
      stock: String(product.stock),
      isFeatured: Boolean(product.isFeatured),
    });
    setModalOpen(true);
  };

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image file must be under 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, image: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      category: form.category.trim(),
      image: form.image.trim() || '/images/placeholder.svg',
      stock: Number(form.stock),
      isFeatured: Boolean(form.isFeatured),
    };

    if (payload.name.length < 2) {
      toast.error('Product name must be at least 2 characters.');
      return;
    }
    if (payload.description.length < 10) {
      toast.error('Description must be at least 10 characters.');
      return;
    }
    if (!Number.isFinite(payload.price) || payload.price < 0) {
      toast.error('Please enter a valid non-negative price.');
      return;
    }
    if (!Number.isInteger(payload.stock) || payload.stock < 0) {
      toast.error('Stock must be a valid non-negative whole number.');
      return;
    }

    try {
      setSaving(true);
      if (editingProduct) {
        await productService.update(editingProduct.id, payload);
        toast.success('Product updated.');
      } else {
        await productService.create(payload);
        toast.success('Product added.');
      }
      setModalOpen(false);
      await loadProducts();
    } catch (err) {
      toast.error(err.message || 'Could not save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    const confirmed = window.confirm(`Delete "${product.name}"? This cannot be undone.`);
    if (!confirmed) return;

    try {
      await productService.remove(product.id);
      toast.success('Product deleted.');
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
    } catch (err) {
      toast.error(err.message || 'Could not delete product.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#18181B]">Product Management</h1>
          <p className="text-sm text-[#71717A] mt-0.5">
            Add, update, price, and manage stock across your catalog.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-[#18181B] px-4 py-2 text-sm font-medium text-white hover:bg-[#27272A] transition-colors self-start"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter products..."
            className="w-full rounded-md border border-[#E7E5E0] bg-white py-2 pl-9 pr-3 text-sm focus:border-[#18181B] focus:outline-none"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
          className="rounded-md border border-[#E7E5E0] bg-white px-3 py-2 text-sm text-[#18181B] focus:border-[#18181B] focus:outline-none"
        >
          <option value="All">All Categories</option>
          {CATEGORY_OPTIONS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingState message="Loading products..." />
      ) : (
        <div className="bg-white border border-[#E7E5E0] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F9F8F6] border-b border-[#E7E5E0] text-xs uppercase tracking-wider text-[#71717A]">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Product</th>
                  <th className="px-5 py-3.5 font-medium">Category</th>
                  <th className="px-5 py-3.5 font-medium">Price</th>
                  <th className="px-5 py-3.5 font-medium">Stock</th>
                  <th className="px-5 py-3.5 font-medium">Featured</th>
                  <th className="px-5 py-3.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E5E0]">
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-sm text-[#71717A]">
                      No products match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product) => (
                    <tr key={product.id} className="hover:bg-[#F9F8F6]/60">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-14 rounded bg-[#F3F1ED] border border-[#E7E5E0] overflow-hidden shrink-0">
                            <ProductImage
                              src={product.image}
                              alt={product.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <span className="font-medium text-[#18181B]">{product.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-[#52525B]">{product.category}</td>
                      <td className="px-5 py-3.5 font-medium text-[#18181B]">
                        {formatCurrency(product.price)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`text-xs font-medium px-2 py-0.5 rounded-full border ${
                            product.stock > 0
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-rose-50 text-rose-800 border-rose-200'
                          }`}
                        >
                          {product.stock}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#71717A]">
                        {product.isFeatured ? 'Yes' : 'No'}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            aria-label={`Edit ${product.name}`}
                            className="inline-flex items-center gap-1 rounded-md border border-[#E7E5E0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#18181B] hover:bg-[#F3F1ED]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(product)}
                            aria-label={`Delete ${product.name}`}
                            className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 overflow-y-auto">
          <div className="bg-white border border-[#E7E5E0] rounded-lg w-full max-w-xl p-6 space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-[#E7E5E0] pb-4">
              <h2 className="text-lg font-semibold text-[#18181B]">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1 text-[#71717A] hover:text-[#18181B]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1">
                  Product Name
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Ceramic Pour-Over Set"
                  className="w-full rounded-md border border-[#E7E5E0] px-3 py-2 text-sm focus:border-[#18181B] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#18181B] mb-1">
                    Category
                  </label>
                  <select
                    value={CATEGORY_OPTIONS.includes(form.category) ? form.category : 'Custom'}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((p) => ({ ...p, category: val === 'Custom' ? '' : val }));
                    }}
                    className="w-full rounded-md border border-[#E7E5E0] px-3 py-2 text-sm focus:border-[#18181B] focus:outline-none"
                  >
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#18181B] mb-1">
                    Price (USD)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={form.price}
                    onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                    placeholder="79.00"
                    className="w-full rounded-md border border-[#E7E5E0] px-3 py-2 text-sm focus:border-[#18181B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#18181B] mb-1">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    required
                    value={form.stock}
                    onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
                    placeholder="25"
                    className="w-full rounded-md border border-[#E7E5E0] px-3 py-2 text-sm focus:border-[#18181B] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Detailed product description..."
                  className="w-full rounded-md border border-[#E7E5E0] px-3 py-2 text-sm focus:border-[#18181B] focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-[#18181B]">
                  Product Image (URL or Upload)
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    required
                    value={form.image}
                    onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
                    placeholder="/images/products/example.jpg or https://..."
                    className="flex-1 rounded-md border border-[#E7E5E0] px-3 py-2 text-sm focus:border-[#18181B] focus:outline-none"
                  />
                  <label className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#E7E5E0] bg-[#F9F8F6] px-3 py-2 text-xs font-medium text-[#18181B] hover:bg-[#F3F1ED] cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
                {form.image && (
                  <div className="h-24 w-32 rounded border border-[#E7E5E0] bg-[#F3F1ED] overflow-hidden">
                    <ProductImage
                      src={form.image}
                      alt="Preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-[#18181B]">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm((p) => ({ ...p, isFeatured: e.target.checked }))}
                  className="rounded border-[#E7E5E0]"
                />
                Feature this product on the home page
              </label>

              <div className="flex justify-end gap-3 border-t border-[#E7E5E0] pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-md border border-[#E7E5E0] px-4 py-2 text-sm font-medium text-[#18181B] hover:bg-[#F3F1ED]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-md bg-[#18181B] px-5 py-2 text-sm font-medium text-white hover:bg-[#27272A] disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
