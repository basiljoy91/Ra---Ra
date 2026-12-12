"use client";

import {
  ArrowRight,
  ChevronDown,
  Info,
  Leaf,
  LockKeyhole,
  Minus,
  PackageCheck,
  Plus,
  RefreshCw,
  ShieldCheck,
  Tag,
  Trash2,
  Truck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { useLocalizedContent } from "@/components/i18n/locale-provider.client";
import {
  getCartAction,
  removeCartLineAction,
  updateCartLineAction,
  updateDiscountCodeAction,
} from "@/features/cart/commerce-cart";
import type { Cart, CartLine } from "@/lib/commerce";
import { CART_UPDATED_EVENT, publishCartUpdated } from "@/lib/commerce/cart-events";
import { formatMoney } from "@/lib/utilities/money";

import styles from "./cart-page.module.css";

type Feedback = { kind: "success" | "error"; message: string } | null;

function CartHero({ quantity }: { quantity: number }) {
  return (
    <section className={styles.hero} aria-labelledby="cart-page-title">
      <Image alt="" aria-hidden="true" className={styles.heroSky} fill priority sizes="100vw" src="/journal/journal-sky-v1.jpg" />
      <i className={styles.heroMountainBack} aria-hidden="true" />
      <i className={styles.heroMountainFront} aria-hidden="true" />
      <Image alt="" aria-hidden="true" className={styles.heroModel} height={1000} priority src="/campaign/walking-model-cutout.png" width={2000} />
      <div className={styles.heroShade} />
      <div className={styles.heroCopy}>
        <p>Your cart <span aria-hidden="true" /></p>
        <h1 id="cart-page-title">
          <span className={styles.desktopHeroTitle}>Shopping cart</span>
          <span className={styles.mobileHeroTitle}>{quantity} {quantity === 1 ? "item" : "items"}</span>
        </h1>
        <p>Review your items <span className={styles.mobileBreak}><br /></span>before checkout.</p>
      </div>
    </section>
  );
}

function CartSkeleton() {
  return (
    <div className={styles.skeleton} aria-label="Loading cart" role="status">
      <div className={styles.skeletonHero} />
      <div className={styles.skeletonBody}>
        <div><i /><i /></div>
        <aside />
      </div>
      <span className="sr-only">Loading your cart</span>
    </div>
  );
}

function getOption(line: CartLine, name: string): string | undefined {
  return line.variant.selectedOptions.find((option) => option.name.toLowerCase() === name.toLowerCase())?.value;
}

function CartLineItem({
  line,
  pending,
  onQuantity,
}: {
  line: CartLine;
  pending: boolean;
  onQuantity: (lineId: string, quantity: number) => void;
}) {
  const maximum = line.variant.quantityAvailable;
  const atMaximum = maximum !== undefined && line.quantity >= maximum;
  const size = getOption(line, "size");
  const colour = getOption(line, "color") ?? getOption(line, "colour");

  return (
    <li className={styles.lineItem}>
      <Link className={styles.lineImage} href={`/products/${line.product.handle}`}>
        {line.variant.image ? (
          <Image
            alt={line.variant.image.alt}
            fill
            sizes="(min-width: 1024px) 230px, 42vw"
            src={line.variant.image.url}
          />
        ) : null}
      </Link>

      <div className={styles.lineDetails}>
        <p className={styles.collectionLabel}>Beyond collection</p>
        <Link href={`/products/${line.product.handle}`}>{line.product.title}</Link>
        <p>Oversized T-Shirt{colour ? ` – ${colour}` : ""}</p>
        {size ? <p className={styles.size}>Size: {size} <ChevronDown aria-hidden="true" /></p> : null}
      </div>

      <div className={styles.quantityControl} aria-label={`${line.product.title} quantity`}>
        <button aria-label={`Decrease ${line.product.title} quantity`} disabled={pending} onClick={() => onQuantity(line.id, line.quantity - 1)} type="button">
          <Minus aria-hidden="true" />
        </button>
        <span aria-live="polite" key={line.quantity}>{line.quantity}</span>
        <button aria-label={`Increase ${line.product.title} quantity`} disabled={pending || atMaximum} onClick={() => onQuantity(line.id, line.quantity + 1)} type="button">
          <Plus aria-hidden="true" />
        </button>
      </div>

      <p className={styles.lineTotal}>{formatMoney(line.total)}</p>
      <button className={styles.removeLine} aria-label={`Remove ${line.product.title}`} disabled={pending} onClick={() => onQuantity(line.id, 0)} type="button">
        <Trash2 aria-hidden="true" />
      </button>
    </li>
  );
}

function PromoCode({
  discounts,
  feedback,
  pending,
  onDiscount,
}: {
  discounts: Cart["discountCodes"];
  feedback: Feedback;
  pending: boolean;
  onDiscount: (code: string, mode: "add" | "remove") => void;
}) {
  const [code, setCode] = useState("");
  return (
    <div className={styles.promoArea}>
      {discounts.map((discount) => (
        <div className={styles.appliedCode} key={discount.code}>
          <Tag aria-hidden="true" />
          <span>{discount.code} · {discount.applicable ? "Applied" : "Not applicable"}</span>
          <button disabled={pending} onClick={() => onDiscount(discount.code, "remove")} type="button">Remove</button>
        </div>
      ))}
      <form className={styles.promoForm} onSubmit={(event) => {
        event.preventDefault();
        if (!code.trim()) return;
        onDiscount(code, "add");
        setCode("");
      }}>
        <label htmlFor="cart-promo"><Tag aria-hidden="true" /><span className="sr-only">Promo code</span></label>
        <input autoComplete="off" id="cart-promo" maxLength={64} onChange={(event) => setCode(event.target.value)} placeholder="Promo code" value={code} />
        <button disabled={pending || !code.trim()} type="submit">Apply</button>
      </form>
      <p aria-live="polite" className={feedback?.kind === "error" ? styles.feedbackError : styles.feedbackSuccess} role="status">{feedback?.message ?? ""}</p>
    </div>
  );
}

function OrderSummary({ cart, pending, onCheckout }: { cart: Cart; pending: boolean; onCheckout: () => void }) {
  return (
    <aside className={styles.summary} aria-labelledby="cart-summary-title">
      <h2 id="cart-summary-title">Order summary</h2>
      <dl>
        <div><dt>Subtotal ({cart.totalQuantity} {cart.totalQuantity === 1 ? "item" : "items"})</dt><dd>{formatMoney(cart.subtotal)}</dd></div>
        <div><dt>Shipping <Info aria-hidden="true" /></dt><dd>Calculated at checkout</dd></div>
        <div><dt>Tax <Info aria-hidden="true" /></dt><dd>Calculated at checkout</dd></div>
      </dl>
      <div className={styles.summaryTotal}>
        <span><strong>Total</strong><small>incl. VAT (if applicable)</small></span>
        <strong key={cart.total.amount}>{formatMoney(cart.total)}</strong>
      </div>
      <button className={styles.checkout} disabled={pending || !cart.checkoutUrl} onClick={onCheckout} type="button">
        <LockKeyhole aria-hidden="true" />
        <span>{pending ? "Saving cart..." : "Proceed to checkout"}</span>
        <ArrowRight aria-hidden="true" />
      </button>
      <p className={styles.checkoutNote}>Secure checkout is hosted by Shopify. Final shipping and taxes are shown before payment.</p>
    </aside>
  );
}

function Benefits() {
  const benefits = [
    { icon: Truck, title: "Fast delivery", text: "Tracked shipping" },
    { icon: RefreshCw, title: "Easy returns", text: "14-day withdrawal" },
    { icon: ShieldCheck, title: "Secure checkout", text: "Shopify encrypted" },
    { icon: Leaf, title: "Premium quality", text: "Supima cotton" },
  ] as const;
  return (
    <section className={styles.benefits} aria-label="Shopping benefits">
      {benefits.map(({ icon: Icon, title, text }) => (
        <div key={title}><Icon aria-hidden="true" /><span><strong>{title}</strong><small>{text}</small></span></div>
      ))}
    </section>
  );
}

function CartHorizon() {
  return (
    <div className={styles.horizon} aria-hidden="true">
      <Image alt="" fill sizes="100vw" src="/journal/journal-sky-v1.jpg" />
      <i className={styles.horizonBack} />
      <i className={styles.horizonFront} />
    </div>
  );
}

function EmptyCart({ configured, feedback }: { configured: boolean; feedback: Feedback }) {
  return (
    <>
      <CartHero quantity={0} />
      <section className={styles.empty}>
        <PackageCheck aria-hidden="true" />
        <p>Your cart</p>
        <h2>Nothing here yet.</h2>
        <p>{configured ? "Explore the BEYOND collection and choose the piece that stays with you." : "Shopify cart and checkout are not connected in this environment yet."}</p>
        <Link href="/collections/beyond">Explore the collection <ArrowRight aria-hidden="true" /></Link>
        <p className={feedback?.kind === "error" ? styles.feedbackError : styles.feedbackSuccess}>{feedback?.message ?? ""}</p>
      </section>
      <Benefits />
      <CartHorizon />
    </>
  );
}

export function CartPageClient() {
  const localize = useLocalizedContent();
  const [cart, setCart] = useState<Cart | null>(null);
  const cartRef = useRef<Cart | null>(null);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const acceptCart = useCallback((nextCart: Cart, message?: string) => {
    cartRef.current = nextCart;
    setCart(nextCart);
    publishCartUpdated(nextCart.totalQuantity);
    if (message) setFeedback({ kind: message.includes("not valid") ? "error" : "success", message });
  }, []);

  const loadCart = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);
    try {
      const result = await getCartAction();
      if (result.status === "success") {
        setConfigured(result.configured);
        cartRef.current = result.cart;
        setCart(result.cart);
        publishCartUpdated(result.cart?.totalQuantity ?? 0);
      } else {
        setFeedback({ kind: "error", message: result.message });
      }
    } catch {
      setFeedback({ kind: "error", message: "Your cart could not be loaded. Try again." });
    } finally {
      if (!quiet) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getCartAction()
      .then((result) => {
        if (!active) return;
        if (result.status === "success") {
          setConfigured(result.configured);
          cartRef.current = result.cart;
          setCart(result.cart);
          publishCartUpdated(result.cart?.totalQuantity ?? 0);
        } else {
          setFeedback({ kind: "error", message: result.message });
        }
      })
      .catch(() => {
        if (active) setFeedback({ kind: "error", message: "Your cart could not be loaded. Try again." });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    const handleExternalCartUpdate = (event: Event) => {
      const count = (event as CustomEvent<{ cartCount?: number }>).detail?.cartCount;
      if (count !== cartRef.current?.totalQuantity) void loadCart(true);
    };
    window.addEventListener(CART_UPDATED_EVENT, handleExternalCartUpdate);
    return () => window.removeEventListener(CART_UPDATED_EVENT, handleExternalCartUpdate);
  }, [loadCart]);

  async function runMutation(key: string, mutation: () => Promise<Awaited<ReturnType<typeof updateCartLineAction>>>): Promise<void> {
    if (pendingKey) return;
    setPendingKey(key);
    setFeedback(null);
    try {
      const result = await mutation();
      if (result.status === "success") acceptCart(result.cart, result.message);
      else setFeedback({ kind: "error", message: result.message });
    } catch {
      setFeedback({ kind: "error", message: "The cart could not be updated. Try again." });
    } finally {
      setPendingKey(null);
    }
  }

  if (loading) return <CartSkeleton />;
  const activeLines = cart?.lines.filter((line) => line.quantity > 0) ?? [];
  if (!cart || activeLines.length === 0) return localize(<EmptyCart configured={configured} feedback={feedback} />);

  return localize(
    <>
      <CartHero quantity={cart.totalQuantity} />
      <div className={styles.cartShell}>
        <div className={styles.cartHeading}>
          <h2>Your cart ({cart.totalQuantity})</h2>
          <Link href="/collections/beyond">Continue shopping <ArrowRight aria-hidden="true" /></Link>
        </div>

        <div className={styles.cartLayout}>
          <div className={styles.cartItems}>
            <ul role="list">
              {activeLines.map((line) => (
                <CartLineItem
                  key={line.id}
                  line={line}
                  onQuantity={(lineId, quantity) => {
                    void runMutation(`line-${lineId}`, () => quantity <= 0 ? removeCartLineAction(lineId) : updateCartLineAction(lineId, quantity));
                  }}
                  pending={pendingKey === `line-${line.id}`}
                />
              ))}
            </ul>
            <PromoCode discounts={cart.discountCodes} feedback={feedback} onDiscount={(code, mode) => { void runMutation("discount", () => updateDiscountCodeAction(code, mode)); }} pending={pendingKey !== null} />
          </div>

          <OrderSummary cart={cart} onCheckout={() => { if (!pendingKey && cart.checkoutUrl) window.location.assign(cart.checkoutUrl); }} pending={pendingKey !== null} />
        </div>
        <Benefits />
      </div>
      <CartHorizon />
    </>
  );
}
