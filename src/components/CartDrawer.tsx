"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X, Trash2, Plus, Minus, ShoppingCart, MessageCircle, CheckCircle2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR, getWhatsAppUrl } from "@/data/store";

export function CartDrawer() {
  const { cart, isCartOpen, setIsCartOpen, removeFromCart, updateQuantity, clearCart, cartSubtotal, settings } =
    useStore();
  const [orderPlaced, setOrderPlaced] = useState(false);

  if (!isCartOpen) return null;

  const close = () => {
    setOrderPlaced(false);
    setIsCartOpen(false);
  };

  const remainingForFreeShipping = Math.max(0, settings.freeShippingThreshold - cartSubtotal);
  const progressPercent = Math.min(100, (cartSubtotal / Math.max(1, settings.freeShippingThreshold)) * 100);

  const whatsappOrderMessage = () => {
    const lines = cart.map((item, idx) => {
      const unitPrice = item.isWholesale ? item.product.wholesalePrice : item.product.price;
      return `${idx + 1}. ${item.product.name} (${item.selectedSize}, ${item.selectedColor}) — Qty: ${item.quantity} × ${formatINR(unitPrice)} [${item.isWholesale ? "WHOLESALE" : "RETAIL"}]`;
    });
    return `Hi JinRaaj! I'd like to place an order:\n\n${lines.join("\n")}\n\nEstimated Total: ${formatINR(cartSubtotal)}\nPlease confirm availability & payment link.`;
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
      <div className="absolute inset-0" onClick={close} />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-lift">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-lg font-semibold text-brand-700">Your Cart</h2>
          <button onClick={close} className="rounded p-1.5 text-muted hover:bg-mist" aria-label="Close cart">
            <X className="h-5 w-5" />
          </button>
        </div>

        {cart.length > 0 && !orderPlaced && (
          <div className="border-b border-line bg-mist px-5 py-3 text-xs text-ink">
            {remainingForFreeShipping === 0 ? (
              <span className="font-medium text-success">You&apos;ve unlocked free shipping!</span>
            ) : (
              <span>
                Add <strong className="text-brand-700">{formatINR(remainingForFreeShipping)}</strong> more
                for free shipping
              </span>
            )}
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-brand-100">
              <div className="h-full rounded-full bg-brand-700 transition-all" style={{ width: `${progressPercent}%` }} />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {orderPlaced ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <CheckCircle2 className="h-14 w-14 text-success" />
              <h3 className="mt-4 text-lg font-semibold text-ink">Order request received</h3>
              <p className="mt-1.5 max-w-xs text-sm text-muted">
                Our team will confirm your order and share payment and tracking details shortly.
              </p>
              <button onClick={close} className="btn-primary mt-6">
                Continue shopping
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                <ShoppingCart className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-ink">Your cart is empty</h3>
              <p className="mt-1 text-sm text-muted">Find helmets, riding gear and accessories.</p>
              <Link href="/shop" onClick={close} className="btn-primary mt-5">
                Shop now
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-line">
              {cart.map((item) => {
                const unitPrice = item.isWholesale ? item.product.wholesalePrice : item.product.price;
                return (
                  <div
                    key={`${item.product.id}-${item.selectedSize}-${item.selectedColor}-${item.isWholesale}`}
                    className="flex gap-3.5 py-4"
                  >
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="h-20 w-20 shrink-0 rounded bg-surface object-cover"
                    />
                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/product/${item.product.slug}`}
                          onClick={close}
                          className="line-clamp-2 text-sm font-medium text-ink hover:text-brand-700"
                        >
                          {item.product.name}
                        </Link>
                        <button
                          onClick={() => removeFromCart(item.product.id, item.selectedSize, item.selectedColor)}
                          className="text-muted hover:text-sale"
                          aria-label="Remove"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs text-muted">
                        {item.selectedSize} · {item.selectedColor}
                        {item.isWholesale && (
                          <span className="ml-1.5 rounded bg-brand-50 px-1.5 py-0.5 font-medium text-brand-700">
                            Wholesale
                          </span>
                        )}
                      </p>
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <div className="flex items-center rounded border border-line">
                          <button
                            onClick={() =>
                              updateQuantity(item.product.id, item.selectedSize, item.selectedColor, item.quantity - 1)
                            }
                            className="px-2 py-1 text-muted hover:text-brand-700"
                            aria-label="Decrease"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-[28px] text-center text-sm font-medium">{item.quantity}</span>
                          <button
                            onClick={() =>
                              updateQuantity(item.product.id, item.selectedSize, item.selectedColor, item.quantity + 1)
                            }
                            className="px-2 py-1 text-muted hover:text-brand-700"
                            aria-label="Increase"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-ink">{formatINR(unitPrice * item.quantity)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {cart.length > 0 && !orderPlaced && (
          <div className="border-t border-line p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted">Subtotal</span>
              <span className="text-lg font-semibold text-ink">{formatINR(cartSubtotal)}</span>
            </div>
            <p className="text-xs text-muted">(Inclusive of All Taxes)</p>
            <div className="mt-4 grid gap-2">
              <button
                onClick={() => {
                  setOrderPlaced(true);
                  clearCart();
                }}
                className="btn-primary w-full py-3"
              >
                Checkout
              </button>
              <a
                href={getWhatsAppUrl(whatsappOrderMessage(), settings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded border border-[#25D366] py-3 text-sm font-semibold text-[#128C4A] transition hover:bg-[#25D366] hover:text-white"
              >
                <MessageCircle className="h-4 w-4" />
                Order on WhatsApp
              </a>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
