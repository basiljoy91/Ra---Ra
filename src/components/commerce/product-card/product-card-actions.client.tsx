"use client";

import Link from "next/link";
import { useState, useTransition } from "react";

import { ProductColourOptions } from "@/components/commerce/product-card/product-colour-options.client";
import { QuickAddDialog } from "@/components/commerce/product-card/quick-add-dialog.client";
import { Button, buttonStyles } from "@/components/ui/button";
import { ShoppingBag } from "lucide-react";
import { publishCartUpdated } from "@/lib/commerce/cart-events";
import { cn } from "@/lib/utilities";
import type {
  ProductCardActionVariant,
  ProductCardQuickAddHandler,
  ProductColourOption,
} from "@/types/product-card";

interface ProductCardActionsProps {
  actionLabel?: string;
  productId: string;
  productTitle: string;
  productHref: string;
  variants: readonly ProductCardActionVariant[];
  colourOptions: readonly ProductColourOption[];
  soldOut: boolean;
  showColourOptions: boolean;
  showQuickAdd: boolean;
  quickAddAction?: ProductCardQuickAddHandler | undefined;
  overlay?: boolean;
}

interface DirectFeedback {
  kind: "success" | "error";
  message: string;
}

export function ProductCardActions({
  actionLabel = "Quick Add",
  productId,
  productTitle,
  productHref,
  variants,
  colourOptions,
  soldOut,
  showColourOptions,
  showQuickAdd,
  quickAddAction,
  overlay = false,
}: ProductCardActionsProps) {
  const initialColour =
    colourOptions.length === 1 ? colourOptions[0]?.value ?? null : null;
  const [selectedColour, setSelectedColour] = useState<string | null>(
    initialColour,
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [feedback, setFeedback] = useState<DirectFeedback | null>(null);
  const [isPending, startTransition] = useTransition();
  const purchasableVariants = variants.filter((variant) => variant.available);

  function handleQuickAdd() {
    setFeedback(null);

    const directVariant =
      purchasableVariants.length === 1 ? purchasableVariants[0] : undefined;

    if (!directVariant || !quickAddAction) {
      setDialogOpen(true);
      return;
    }

    startTransition(async () => {
      try {
        const result = await quickAddAction({
          productId,
          variantId: directVariant.id,
          quantity: 1,
        });
        setFeedback({
          kind: result.status,
          message:
            result.message ??
            "Added to your bag.",
        });
        if (result.status === "success" && result.cartCount !== undefined) {
          publishCartUpdated(result.cartCount);
        }
      } catch {
        setFeedback({
          kind: "error",
          message: "The item could not be added. Try again.",
        });
      }
    });
  }

  if (!showColourOptions && !showQuickAdd) {
    return null;
  }

  return (
    <div
      className={cn(
        overlay
          ? "absolute right-3 bottom-3 z-20"
          : "mt-2 grid gap-3",
      )}
      data-product-card-overlay-actions={overlay || undefined}
    >
      {showColourOptions ? (
        <ProductColourOptions
          onChange={(value) => {
            setSelectedColour(value);
            setFeedback(null);
          }}
          options={colourOptions}
          selectedValue={selectedColour}
        />
      ) : null}

      {showQuickAdd ? (
        soldOut ? (
          <Button
            aria-label={overlay ? `${productTitle} is sold out` : undefined}
            className={overlay ? "size-11 min-h-0 min-w-0 rounded-full border-white/65 bg-[#f7f0e8]/94 p-0 text-[#111] shadow-lg backdrop-blur-sm" : "w-full"}
            disabled
            size="md"
            variant="secondary"
          >
            {overlay ? <ShoppingBag aria-hidden="true" size={17} /> : "Sold Out"}
          </Button>
        ) : quickAddAction ? (
          <Button
            aria-haspopup={purchasableVariants.length > 1 ? "dialog" : undefined}
            aria-label={overlay ? `${actionLabel}: ${productTitle}` : undefined}
            className={overlay ? "size-11 min-h-0 min-w-0 rounded-full border-white/65 bg-[#f7f0e8]/94 p-0 text-[#111] shadow-lg backdrop-blur-sm hover:scale-105" : "w-full"}
            disabled={isPending}
            onClick={handleQuickAdd}
            size="md"
            variant="secondary"
          >
            {overlay ? (
              <>
                <ShoppingBag aria-hidden="true" size={17} />
                <span className="sr-only">{isPending ? "Adding…" : actionLabel}</span>
              </>
            ) : isPending ? "Adding…" : actionLabel}
          </Button>
        ) : (
          <Link
            className={buttonStyles({
              variant: "secondary",
              size: "md",
              className: overlay
                ? "size-11 min-h-0 min-w-0 rounded-full border-white/65 bg-[#f7f0e8]/94 p-0 text-[#111] shadow-lg backdrop-blur-sm hover:scale-105"
                : "w-full",
            })}
            aria-label={overlay ? `Choose options: ${productTitle}` : undefined}
            href={productHref}
          >
            {overlay ? (
              <>
                <ShoppingBag aria-hidden="true" size={17} />
                <span className="sr-only">Choose Options</span>
              </>
            ) : "Choose Options"}
          </Link>
        )
      ) : null}

      <p
        aria-live="polite"
        className={cn(
          overlay ? "sr-only" : "type-caption min-h-5",
          feedback?.kind === "success" && "text-success",
          feedback?.kind === "error" && "text-error",
        )}
        role="status"
      >
        {feedback?.message ?? ""}
      </p>

      {quickAddAction ? (
        <QuickAddDialog
          colourOptions={colourOptions}
          onClose={() => setDialogOpen(false)}
          onColourChange={setSelectedColour}
          open={dialogOpen}
          productId={productId}
          productTitle={productTitle}
          quickAddAction={quickAddAction}
          selectedColour={selectedColour}
          variants={variants}
        />
      ) : null}
    </div>
  );
}
