"use client";

import { ArrowUpRight, Search, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useDeferredValue, useEffect, useId, useRef, useState } from "react";

import { searchProductsAction } from "@/features/search/commerce-search";
import type { Product } from "@/lib/commerce";
import { cn } from "@/lib/utilities";

import styles from "./shop-inline-search.module.css";

interface ShopInlineSearchProps {
  placement?: "header" | "bottom";
}

export function ShopInlineSearch({
  placement = "header",
}: ShopInlineSearchProps) {
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<readonly Product[]>([]);
  const [completedQuery, setCompletedQuery] = useState("");
  const [searchError, setSearchError] = useState(false);
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());
  const searching =
    deferredQuery.length >= 2 && completedQuery !== deferredQuery;
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const resultId = useId();

  useEffect(() => {
    if (!expanded) return;
    inputRef.current?.focus();
  }, [expanded]);

  useEffect(() => {
    if (!expanded) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setExpanded(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setExpanded(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [expanded]);

  useEffect(() => {
    if (deferredQuery.length < 2) {
      return;
    }

    let active = true;
    searchProductsAction(deferredQuery)
      .then((products) => {
        if (active) {
          setResults(products);
          setCompletedQuery(deferredQuery);
          setSearchError(false);
        }
      })
      .catch(() => {
        if (active) {
          setResults([]);
          setCompletedQuery(deferredQuery);
          setSearchError(true);
        }
      });

    return () => {
      active = false;
    };
  }, [deferredQuery]);

  const collapse = () => {
    setExpanded(false);
    setQuery("");
    setResults([]);
    setCompletedQuery("");
    setSearchError(false);
  };

  return (
    <div
      className={cn(styles.root, placement === "bottom" && styles.bottomRoot)}
      data-expanded={expanded}
      data-placement={placement}
      data-shop-inline-search
      ref={rootRef}
    >
      <div className={styles.shell}>
        <button
          aria-controls={resultId}
          aria-expanded={expanded}
          aria-label={expanded ? "Focus product search" : "Search products"}
          className={styles.trigger}
          onClick={() => {
            if (expanded) {
              inputRef.current?.focus();
            } else {
              setExpanded(true);
            }
          }}
          type="button"
        >
          <Search aria-hidden="true" size={20} strokeWidth={1.65} />
          {placement === "bottom" ? (
            <span className={styles.bottomLabel}>Search</span>
          ) : null}
        </button>
        <input
          aria-label="Search products"
          aria-controls={resultId}
          autoComplete="off"
          className={styles.input}
          onChange={(event) => setQuery(event.currentTarget.value)}
          placeholder="Search products…"
          ref={inputRef}
          tabIndex={expanded ? 0 : -1}
          type="search"
          value={query}
        />
        <button
          aria-label="Close product search"
          className={styles.close}
          onClick={collapse}
          tabIndex={expanded ? 0 : -1}
          type="button"
        >
          <X aria-hidden="true" size={17} strokeWidth={1.6} />
        </button>
      </div>

      <div
        aria-hidden={!expanded}
        aria-live="polite"
        className={styles.results}
        id={resultId}
        inert={!expanded}
      >
        {deferredQuery.length < 2 ? (
          <p className={styles.status}>Type at least two letters to find a piece.</p>
        ) : searching ? (
          <p className={styles.status}>Searching the collection…</p>
        ) : searchError ? (
          <p className={styles.status}>Search is temporarily unavailable. Please try again.</p>
        ) : results.length === 0 ? (
          <p className={styles.status}>No pieces match “{query.trim()}”.</p>
        ) : (
          <ul className={styles.list} role="list">
            {results.map((product) => {
              const image = product.images[0];
              const title = product.title.replace(" — Development Mock", "");

              return (
                <li key={product.id}>
                  <Link
                    className={styles.resultLink}
                    href={`/products/${product.handle}`}
                    onClick={collapse}
                  >
                    <span className={styles.resultImage}>
                      {image ? (
                        <Image alt="" fill sizes="56px" src={image.url} />
                      ) : null}
                    </span>
                    <span>
                      <span className={styles.resultTitle}>{title}</span>
                      <span className={styles.resultMeta}>
                        {product.artworkPlacement ?? "RA & RA T-Shirt"}
                      </span>
                    </span>
                    <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.5} />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
