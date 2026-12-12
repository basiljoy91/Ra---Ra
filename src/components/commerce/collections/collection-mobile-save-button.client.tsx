"use client";

import { Heart } from "lucide-react";
import { useEffect, useState } from "react";

const STORAGE_KEY = "ra.saved-products";

export function CollectionMobileSaveButton({
  productId,
  productTitle,
}: {
  productId: string;
  productTitle: string;
}) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]") as unknown;
      if (Array.isArray(stored)) setSaved(stored.includes(productId));
    } catch {
      setSaved(false);
    }
  }, [productId]);

  function toggleSaved() {
    setSaved((current) => {
      const next = !current;
      try {
        const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]") as unknown;
        const ids = new Set(Array.isArray(stored) ? stored.filter((value): value is string => typeof value === "string") : []);
        if (next) ids.add(productId);
        else ids.delete(productId);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(ids)));
      } catch {
        // The visual state still works if storage is unavailable.
      }
      return next;
    });
  }

  return (
    <button
      aria-label={`${saved ? "Remove" : "Save"} ${productTitle}`}
      aria-pressed={saved}
      onClick={toggleSaved}
      type="button"
    >
      <Heart aria-hidden="true" fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
