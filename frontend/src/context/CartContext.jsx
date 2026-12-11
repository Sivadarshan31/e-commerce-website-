import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext(null);
const CART_STORAGE_KEY = 'nova_store_cart';

function readStoredCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readStoredCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [items]);

  const addToCart = useCallback((product, quantity = 1) => {
    if (!product || product.stock <= 0) {
      toast.error('This item is currently out of stock.');
      return false;
    }

    const qty = Math.max(1, Number(quantity) || 1);
    let exceeded = false;

    setItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        const nextQty = existing.quantity + qty;
        if (nextQty > product.stock) {
          exceeded = true;
          return prev.map((item) =>
            item.id === product.id ? { ...item, quantity: product.stock, stock: product.stock } : item
          );
        }
        return prev.map((item) =>
          item.id === product.id
            ? {
                ...item,
                name: product.name,
                price: Number(product.price),
                image: product.image,
                category: product.category,
                stock: product.stock,
                quantity: nextQty,
              }
            : item
        );
      }

      const clampedQty = Math.min(qty, product.stock);
      if (qty > product.stock) exceeded = true;
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: Number(product.price),
          image: product.image,
          category: product.category,
          stock: product.stock,
          quantity: clampedQty,
        },
      ];
    });

    if (exceeded) {
      toast.error(`Adjusted to maximum available stock (${product.stock}).`);
    } else {
      toast.success(`Added ${product.name} to cart`);
    }
    return true;
  }, []);

  const updateQuantity = useCallback((productId, nextQuantity) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.id !== productId) return item;
          const clamped = Math.min(Math.max(0, Number(nextQuantity) || 0), item.stock || 999);
          return { ...item, quantity: clamped };
        })
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((productId) => {
    setItems((prev) => prev.filter((item) => item.id !== productId));
    toast.success('Item removed from cart');
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => Number(items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0).toFixed(2)),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        total: subtotal,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
