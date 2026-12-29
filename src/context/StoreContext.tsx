"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { PRODUCTS, Product } from "@/data/catalog";
import {
  BIKE_BRANDS,
  BRAND_PARTNERS,
  CATEGORIES,
  STORE_INFO,
  type BikeBrand,
  type BrandPartner,
  type CategoryInfo,
  type StoreSettings,
} from "@/data/store";
import type { StorefrontData } from "@/sanity/fetchers";

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
  isWholesale: boolean;
}

interface StoreContextValue {
  categories: CategoryInfo[];
  navbarCategories: CategoryInfo[];
  products: Product[];
  vehicles: BikeBrand[];
  settings: StoreSettings;
  brands: BrandPartner[];
  cart: CartItem[];
  wishlist: string[];
  isCartOpen: boolean;
  isSearchOpen: boolean;
  isWholesaleMode: boolean;
  quickViewProduct: Product | null;
  toastMessage: string | null;
  setIsCartOpen: (open: boolean) => void;
  setIsSearchOpen: (open: boolean) => void;
  setIsWholesaleMode: (mode: boolean) => void;
  setQuickViewProduct: (product: Product | null) => void;
  addToCart: (
    product: Product,
    options?: { size?: string; color?: string; quantity?: number; wholesale?: boolean }
  ) => void;
  removeFromCart: (productId: string, size: string, color: string) => void;
  updateQuantity: (productId: string, size: string, color: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  cartCount: number;
  cartSubtotal: number;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({
  children,
  initialData,
}: {
  children: React.ReactNode;
  initialData?: StorefrontData;
}) {
  const categories = initialData?.categories ?? CATEGORIES;
  const navbarCategories = initialData?.navbarCategories ?? CATEGORIES.slice(0, 6);
  const products = initialData?.products ?? PRODUCTS;
  const vehicles = initialData?.vehicles ?? BIKE_BRANDS;
  const settings = initialData?.settings ?? STORE_INFO;
  const brands = initialData?.brands ?? BRAND_PARTNERS;

  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isWholesaleMode, setIsWholesaleMode] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("jinraaj_cart");
      const savedWish = localStorage.getItem("jinraaj_wishlist");
      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedWish) setWishlist(JSON.parse(savedWish));
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("jinraaj_cart", JSON.stringify(cart));
      localStorage.setItem("jinraaj_wishlist", JSON.stringify(wishlist));
    } catch {
      // ignore storage errors
    }
  }, [cart, wishlist, hydrated]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const addToCart = (
    product: Product,
    options?: { size?: string; color?: string; quantity?: number; wholesale?: boolean }
  ) => {
    const useWholesale = options?.wholesale ?? isWholesaleMode;
    const size = options?.size || product.sizes[0] || "Standard";
    const color = options?.color || product.colors[0]?.name || "Standard";
    const qty = options?.quantity ?? (useWholesale ? product.moq : 1);

    setCart((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.product.id === product.id &&
          item.selectedSize === size &&
          item.selectedColor === color &&
          item.isWholesale === useWholesale
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
        return next;
      }
      return [
        ...prev,
        {
          product,
          quantity: qty,
          selectedSize: size,
          selectedColor: color,
          isWholesale: useWholesale,
        },
      ];
    });
    showToast(
      useWholesale
        ? `Added ${qty} pcs (${product.name}) to Bulk Quote Cart`
        : `Added ${product.name} to Cart`
    );
  };

  const removeFromCart = (productId: string, size: string, color: string) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(
            item.product.id === productId &&
            item.selectedSize === size &&
            item.selectedColor === color
          )
      )
    );
  };

  const updateQuantity = (productId: string, size: string, color: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, size, color);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId &&
        item.selectedSize === size &&
        item.selectedColor === color
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      showToast(exists ? "Removed from Wishlist" : "Saved to Wishlist");
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (acc, item) =>
      acc +
      (item.isWholesale ? item.product.wholesalePrice : item.product.price) * item.quantity,
    0
  );

  return (
    <StoreContext.Provider
      value={{
        categories,
        navbarCategories,
        products,
        vehicles,
        settings,
        brands,
        cart,
        wishlist,
        isCartOpen,
        isSearchOpen,
        isWholesaleMode,
        quickViewProduct,
        toastMessage,
        setIsCartOpen,
        setIsSearchOpen,
        setIsWholesaleMode,
        setQuickViewProduct,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        toggleWishlist,
        cartCount,
        cartSubtotal,
        showToast,
      }}
    >
      {children}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded bg-brand-700 px-5 py-3 text-sm font-medium text-white shadow-lift">
          {toastMessage}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
