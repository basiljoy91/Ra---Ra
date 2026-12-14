"use client";

import { Check, ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition } from "react";

import styles from "@/components/commerce/collections/collection-shop.module.css";
import { buildCollectionHref } from "@/lib/collections";
import type {
  CollectionQueryState,
  CollectionSort,
} from "@/types/collection";

const sortOptions: ReadonlyArray<{ value: CollectionSort; label: string }> = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "title-asc", label: "Name: A to Z" },
];

interface CollectionSortControlProps {
  collectionHandle: string;
  state: CollectionQueryState;
}

export function CollectionSortControl({
  collectionHandle,
  state,
}: CollectionSortControlProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const controlRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const currentOption =
    sortOptions.find((option) => option.value === state.sort) ?? sortOptions[0]!;

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!controlRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function focusOption(index: number) {
    const options = menuRef.current?.querySelectorAll<HTMLButtonElement>(
      '[role="option"]',
    );
    options?.[index]?.focus();
  }

  function openAndFocus(index: number) {
    setOpen(true);
    window.requestAnimationFrame(() => focusOption(index));
  }

  function handleChange(nextSort: CollectionSort) {
    setOpen(false);
    window.requestAnimationFrame(() => triggerRef.current?.focus());
    if (nextSort === state.sort) return;

    const href = buildCollectionHref(collectionHandle, state, {
      sort: nextSort,
      page: 1,
    });

    startTransition(() => {
      router.push(href, { scroll: false });
    });
  }

  return (
    <div
      className={styles.sortControl}
      data-open={open}
      ref={controlRef}
    >
      <button
        aria-busy={isPending}
        aria-controls={menuId}
        aria-expanded={open}
        aria-haspopup="listbox"
        className={styles.sortTrigger}
        disabled={isPending}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            openAndFocus(Math.max(0, sortOptions.findIndex((option) => option.value === state.sort)));
          }
          if (event.key === "ArrowUp") {
            event.preventDefault();
            openAndFocus(sortOptions.length - 1);
          }
        }}
        ref={triggerRef}
        type="button"
      >
        <span className={styles.sortTriggerLabel}>Sort</span>
        <strong>{currentOption.label}</strong>
        <ChevronDown aria-hidden="true" size={15} strokeWidth={1.7} />
      </button>

      <div
        aria-hidden={!open}
        aria-label="Sort products"
        className={styles.sortMenu}
        id={menuId}
        inert={!open}
        ref={menuRef}
        role="listbox"
      >
        {sortOptions.map((option, index) => {
          const selected = option.value === state.sort;

          return (
            <button
              aria-selected={selected}
              className={styles.sortOption}
              data-selected={selected}
              key={option.value}
              onClick={() => handleChange(option.value)}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  focusOption((index + 1) % sortOptions.length);
                }
                if (event.key === "ArrowUp") {
                  event.preventDefault();
                  focusOption((index - 1 + sortOptions.length) % sortOptions.length);
                }
                if (event.key === "Home") {
                  event.preventDefault();
                  focusOption(0);
                }
                if (event.key === "End") {
                  event.preventDefault();
                  focusOption(sortOptions.length - 1);
                }
              }}
              role="option"
              tabIndex={open ? 0 : -1}
              type="button"
            >
              <span>{option.label}</span>
              {selected ? <Check aria-hidden="true" size={14} strokeWidth={1.8} /> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
