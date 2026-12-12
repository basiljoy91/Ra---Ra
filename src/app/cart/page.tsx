import type { Metadata } from "next";

import { CartPageClient } from "@/components/commerce/cart/cart-page-client";
import { LocalizedContent } from "@/components/i18n/locale-provider.client";

export const metadata: Metadata = {
  title: "Your Cart",
  description: "Review your RA & RA selection before continuing to secure Shopify checkout.",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return (
    <LocalizedContent>
      <div data-cart-page className="bg-[#f6f0ea] text-[#181512]">
        <CartPageClient />
      </div>
    </LocalizedContent>
  );
}
