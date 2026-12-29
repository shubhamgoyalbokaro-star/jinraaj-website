"use client";

import React from "react";
import { MessageCircle } from "lucide-react";
import { getWhatsAppUrl } from "@/data/store";
import { useStore } from "@/context/StoreContext";

export function WhatsAppFloat() {
  const { settings } = useStore();
  const url = getWhatsAppUrl(
    "Hi JinRaaj team! I'm browsing your website and need help with 2-wheeler accessories / EV parts / wholesale pricing.",
    settings.whatsappNumber
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lift transition hover:scale-105"
    >
      <MessageCircle className="h-6 w-6" />
    </a>
  );
}
