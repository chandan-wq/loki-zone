"use client";

import { MessageCircle } from "lucide-react";
import { useAdminStore } from "@/store/useAdminStore";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export default function WhatsAppFloatingButton() {
  const { storeSettings } = useAdminStore();
  const href = buildWhatsAppUrl(
    storeSettings.whatsappNumber || "",
    "Namaste! I need help with a table tennis product."
  );
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-20 sm:bottom-6 left-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg transition-transform duration-150 hover:scale-105 active:scale-95"
    >
      <MessageCircle className="h-6 w-6" />
    </a>
  );
}
