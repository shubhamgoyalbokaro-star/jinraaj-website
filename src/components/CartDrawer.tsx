"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X, Trash2, Plus, Minus, ShoppingCart, MessageCircle, CheckCircle2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { buildWhatsAppOrderMessage, formatINR, getWhatsAppUrl } from "@/data/store";

export function CartDrawer() {
  const { cart, isCartOpen, setIsCartOpen, removeFromCart, updateQuantity, clearCart, cartSubtotal, settings } =
    useStore();
  const [step, setStep] = useState<"cart" | "sent">("cart");

  if (!isCartOpen) return null;

  const close = () => {
    setStep("cart");
    setIsCartOpen(false);
  };

  const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
  const remainingForFreeShipping = Math.max(0, settings.freeShippingThreshold - cartSubtotal);
  const progressPercent = Math.min(100, (cartSubtotal / Math.max(1, settings.freeShippingThreshold)) * 100);

  const whatsappOrderUrl = getWhatsAppUrl(
    buildWhatsAppOrderMessage(
      cart.map((item) => ({
        name: item.product.name,
        quantity: item.quantity,
        color: item.selectedColor,
        size: item.selectedSize,
        wholesale: item.isWholesale,
      })),
      settings.brandName
    ),
    settings.whatsappNumber
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
      <div className="absolute inset-0" onClick={close} />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-lift">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-lg font-semibold text-brand-700">Your Order List</h2>
          <button onClick={close} className="rounded p-1.5 text-muted hover:bg-mist" aria-label="Close cart">
            <X className="h-5 w-5" />
          </button>
        </div>

        {cart.length > 0 && step === "cart" && cartSubtotal > 0 && (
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
          {step === "sent" ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <CheckCircle2 className="h-14 w-14 text-[#25D366]" />
              <h3 className="mt-4 text-lg font-semibold text-ink">Order list opened in WhatsApp</h3>
              <p className="mt-1.5 max-w-xs text-sm text-muted">
                Tap <strong>Send</strong> in WhatsApp to share your order with {settings.brandName}. We&apos;ll
                confirm stock &amp; pricing right away.
              </p>
              <div className="mt-6 flex w-full max-w-xs flex-col gap-2">
                <a
                  href={whatsappOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded bg-[#25D366] py-2.5 text-sm font-semibold text-white hover:bg-[#1ebe5d]"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp didn&apos;t open? Tap here
                </a>
                <button
                  onClick={() => {
                    clearCart();
                    close();
                  }}
                  className="btn-primary w-full py-2.5"
                >
                  Clear list &amp; continue shopping
                </button>
                <button onClick={() => setStep("cart")} className="btn-outline w-full py-2.5">
                  Keep items in list
                </button>
              </div>
            </div>
          ) : cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                <ShoppingCart className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-ink">Your order list is empty</h3>
              <p className="mt-1 text-sm text-muted">Select helmets, EV parts &amp; accessories to send on WhatsApp.</p>
              <Link href="/shop" onClick={close} className="btn-primary mt-5">
                Browse products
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
                        <span className="text-sm font-semibold text-ink">
                          {unitPrice > 0 ? formatINR(unitPrice * item.quantity) : "On request"}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {cart.length > 0 && step === "cart" && (
          <div className="border-t border-line p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted">
                Estimated Total ({totalQty} {totalQty === 1 ? "pc" : "pcs"})
              </span>
              <span className="text-lg font-semibold text-ink">
                {cartSubtotal > 0 ? formatINR(cartSubtotal) : "On request"}
              </span>
            </div>
            <p className="text-xs text-muted">No online payment — confirm directly on WhatsApp</p>
            <a
              href={whatsappOrderUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setTimeout(() => setStep("sent"), 400)}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded bg-[#25D366] py-3 text-sm font-semibold text-white transition hover:bg-[#1ebe5d]"
            >
              <MessageCircle className="h-4 w-4" />
              Order on WhatsApp
            </a>
          </div>
        )}
      </aside>
    </div>
  );
}
