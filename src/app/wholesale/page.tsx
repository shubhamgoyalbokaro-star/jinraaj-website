"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShieldCheck, Truck, Package, MessageCircle, CheckCircle2, Phone, Mail, ChevronRight } from "lucide-react";
import { formatINR, getWhatsAppUrl, telHref, formatPrice } from "@/data/store";
import { useStore } from "@/context/StoreContext";

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: "100% ISI certified stock",
    text: "Genuine BIS / ISI IS:4151 and ECE certified cartons with full GST billing.",
  },
  {
    icon: Package,
    title: "Mixed cartons",
    text: "Mix sizes (M, L, XL) and finishes to match what your customers buy.",
  },
  {
    icon: Truck,
    title: "Fast pan-India dispatch",
    text: "24-hour dispatch through trusted transport partners, with quick WhatsApp reorders.",
  },
];

export default function WholesalePage() {
  const [form, setForm] = useState({
    businessName: "",
    contactName: "",
    phone: "",
    city: "",
    brands: "O2, 3 ACES, ASHO, Kaiser",
    quantity: "25 – 50 pcs",
    notes: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const { brands, products, settings } = useStore();
  const wholesaleBrands = brands.filter((b) => b.tier === "Authorised Wholesale");
  const rateProducts = products.filter((p) => p.price > 0).slice(0, 10);
  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [key]: e.target.value });

  const whatsappSummary = `Hi JinRaaj Wholesale Desk (Jain Sons Enterprises)!\n\nDealer Inquiry:\nBusiness: ${form.businessName || "New Dealer"}\nContact: ${form.contactName}\nPhone: ${form.phone}\nCity/State: ${form.city}\nInterested Brands: ${form.brands}\nEst. Quantity: ${form.quantity}\nNotes: ${form.notes || "Please share latest wholesale price list & MOQ."}`;

  return (
    <div className="flex flex-col">
      <section className="bg-brand-700 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:py-16">
          <nav className="flex items-center gap-1 text-xs text-white/70">
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span>Wholesale</span>
          </nav>
          <h1 className="mt-4 max-w-3xl text-3xl font-semibold leading-tight sm:text-4xl">
            Wholesale helmets & riding gear for dealers across India
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-white/80 sm:text-base">
            Authorised distributor for O2, 3 ACES, ASHO, Kaiser, Studds, Steelbird, 4U Supreme and
            Ample — supplying helmet shops, showrooms and fleet buyers.
          </p>
          <a href="#quote" className="mt-6 inline-flex rounded bg-white px-6 py-3 text-sm font-semibold text-brand-700 hover:bg-brand-50">
            Request price list
          </a>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-4 px-4 py-10 sm:grid-cols-3">
        {BENEFITS.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-card border border-line bg-white p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-700">
              <Icon className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-base font-semibold text-ink">{title}</h3>
            <p className="mt-1 text-sm text-muted">{text}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 pb-10">
        <h2 className="section-title">Brands We Distribute</h2>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {wholesaleBrands.map((b) => (
            <div key={b.name} className="rounded-card border border-line bg-mist p-4">
              <span className="text-base font-semibold text-brand-700">{b.name}</span>
              <p className="mt-0.5 text-xs text-muted">{b.specialty}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 pb-10">
        <div className="overflow-hidden rounded-card border border-line">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-mist px-5 py-4">
            <div>
              <h2 className="text-lg font-semibold text-brand-700">Indicative Dealer Rates</h2>
              <p className="text-xs text-muted">Extra slab discounts on 50+ and 100+ unit orders.</p>
            </div>
            <span className="rounded bg-white px-3 py-1 text-xs font-medium text-brand-700">GST invoice included</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-5 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Brand</th>
                  <th className="px-4 py-3 font-medium">MRP</th>
                  <th className="px-4 py-3 font-medium">Dealer rate</th>
                  <th className="px-4 py-3 font-medium">MOQ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rateProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-brand-50/50">
                    <td className="px-5 py-3">
                      <Link href={`/product/${p.slug}`} className="font-medium text-ink hover:text-brand-700">
                        {p.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-muted">{p.brand}</td>
                    <td className="px-4 py-3 text-muted">{formatINR(p.originalPrice ?? p.price)}</td>
                    <td className="px-4 py-3 font-semibold text-brand-700">{formatPrice(p.wholesalePrice)}</td>
                    <td className="px-4 py-3 text-ink">{p.moq} pcs</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="quote" className="mx-auto w-full max-w-7xl scroll-mt-36 px-4 pb-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-card border border-line bg-white p-6 sm:p-8 lg:col-span-2">
            <h2 className="text-xl font-semibold text-brand-700">Request wholesale price list</h2>
            <p className="mt-1 text-sm text-muted">We reply within 24 hours.</p>

            {submitted ? (
              <div className="mt-6 rounded-card bg-mist p-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-success" />
                <h3 className="mt-3 text-lg font-semibold text-ink">Thanks — your inquiry is ready</h3>
                <p className="mt-1 text-sm text-muted">Send it to our WhatsApp desk for the fastest reply.</p>
                <a
                  href={getWhatsAppUrl(whatsappSummary, settings.whatsappNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-2 rounded bg-[#25D366] px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
                >
                  <MessageCircle className="h-4 w-4" />
                  Send on WhatsApp
                </a>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSubmitted(true);
                }}
                className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2"
              >
                <label className="text-sm font-medium text-ink">
                  Shop / business name *
                  <input required value={form.businessName} onChange={update("businessName")} placeholder="e.g. Royal Moto Accessories" className="input mt-1.5" />
                </label>
                <label className="text-sm font-medium text-ink">
                  Your name *
                  <input required value={form.contactName} onChange={update("contactName")} className="input mt-1.5" />
                </label>
                <label className="text-sm font-medium text-ink">
                  Phone / WhatsApp *
                  <input required value={form.phone} onChange={update("phone")} placeholder="+91 98XXX XXXXX" className="input mt-1.5" />
                </label>
                <label className="text-sm font-medium text-ink">
                  City & state *
                  <input required value={form.city} onChange={update("city")} placeholder="e.g. Ranchi, Jharkhand" className="input mt-1.5" />
                </label>
                <label className="text-sm font-medium text-ink">
                  Brands / categories
                  <input value={form.brands} onChange={update("brands")} className="input mt-1.5" />
                </label>
                <label className="text-sm font-medium text-ink">
                  Estimated quantity
                  <select value={form.quantity} onChange={update("quantity")} className="input mt-1.5">
                    <option>10 – 25 pcs</option>
                    <option>25 – 50 pcs</option>
                    <option>50 – 150 pcs</option>
                    <option>150+ pcs</option>
                  </select>
                </label>
                <label className="text-sm font-medium text-ink sm:col-span-2">
                  Anything else?
                  <textarea rows={3} value={form.notes} onChange={update("notes")} placeholder="Specific models, delivery timeline..." className="input mt-1.5" />
                </label>
                <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row">
                  <button type="submit" className="btn-primary flex-1 py-3">
                    Submit inquiry
                  </button>
                  <a
                    href={getWhatsAppUrl(whatsappSummary, settings.whatsappNumber)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded border border-[#25D366] px-5 py-3 text-sm font-semibold text-[#128C4A] hover:bg-[#25D366] hover:text-white"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp instead
                  </a>
                </div>
              </form>
            )}
          </div>

          <div className="rounded-card bg-mist p-6 sm:p-8">
            <h3 className="text-lg font-semibold text-brand-700">{settings.legalName}</h3>
            <p className="mt-1 text-sm text-muted">Call or WhatsApp for live stock and carton rates.</p>
            <div className="mt-5 space-y-3">
              {[
                { href: telHref(settings.phonePrimary), icon: Phone, label: "Wholesale line", value: settings.phonePrimary },
                ...(settings.phoneSecondary
                  ? [{ href: telHref(settings.phoneSecondary), icon: Phone, label: "Dispatch line", value: settings.phoneSecondary }]
                  : []),
                { href: `mailto:${settings.email}`, icon: Mail, label: "Email", value: settings.email },
              ].map(({ href, icon: Icon, label, value }) => (
                <a key={label} href={href} className="flex items-center gap-3 rounded-card bg-white p-3.5 transition hover:shadow-card">
                  <Icon className="h-5 w-5 shrink-0 text-brand-700" />
                  <div className="min-w-0">
                    <span className="block text-xs text-muted">{label}</span>
                    <span className="block break-all text-sm font-semibold text-ink">{value}</span>
                  </div>
                </a>
              ))}
            </div>
            <p className="mt-5 text-xs text-muted">{settings.hours}</p>
            {settings.gst && <p className="mt-1 text-xs text-muted">GSTIN: {settings.gst}</p>}
          </div>
        </div>
      </section>
    </div>
  );
}
