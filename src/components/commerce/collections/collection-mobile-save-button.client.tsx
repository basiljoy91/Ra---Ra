"use client";

import { Heart } from "lucide-react";
import { useSyncExternalStore } from "react";

const STORAGE_KEY = "ra.saved-products";
const SAVED_EVENT = "ra:saved-products";

function readSavedIds(): Set<string> {
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]") as unknown;
    return new Set(
      Array.isArray(stored)
        ? stored.filter((value): value is string => typeof value === "string")
        : [],
    );
  } catch {
    return new Set();
  }
}

function subscribeToSavedProducts(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(SAVED_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(SAVED_EVENT, callback);
  };
}

export function CollectionMobileSaveButton({
  productId,
  productTitle,
}: {
  productId: string;
  productTitle: string;
}) {
  const saved = useSyncExternalStore(
    subscribeToSavedProducts,
    () => readSavedIds().has(productId),
    () => false,
  );

  function toggleSaved() {
    try {
      const ids = readSavedIds();
      if (saved) ids.delete(productId);
      else ids.add(productId);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(ids)));
      window.dispatchEvent(new Event(SAVED_EVENT));
    } catch {
      // Saving remains optional when browser storage is unavailable.
    }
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
