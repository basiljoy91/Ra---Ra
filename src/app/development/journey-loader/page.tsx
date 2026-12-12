import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import {
  BeyondLoader,
  type BeyondLoaderVariant,
} from "@/components/ui/beyond-loader";
import { buttonStyles } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Beyond Loader Development Showcase",
  robots: {
    index: false,
    follow: false,
  },
};

interface BeyondLoaderShowcaseProps {
  searchParams: Promise<{ fullscreen?: string; variant?: string }>;
}

const loaderVariants = [
  {
    value: "portal",
    name: "Beyond Portal",
    description:
      "The recommended master loader: eclipse, duality, time and the threshold beyond the known.",
  },
  {
    value: "time-signal",
    name: "Time Signal",
    description:
      "Twin lunar phases and a calibrated signal line, grounded most directly in Beyond Time.",
  },
  {
    value: "infinite-threshold",
    name: "Infinite Threshold",
    description:
      "A continuous path crossing a luminous boundary, joining Beyond Limits and Beyond Fear.",
  },
] satisfies ReadonlyArray<{
  value: BeyondLoaderVariant;
  name: string;
  description: string;
}>;

function isBeyondLoaderVariant(value: string | undefined): value is BeyondLoaderVariant {
  return loaderVariants.some((variant) => variant.value === value);
}

export default async function BeyondLoaderShowcase({
  searchParams,
}: BeyondLoaderShowcaseProps) {
  const { fullscreen, variant } = await searchParams;
  const activeVariant = isBeyondLoaderVariant(variant) ? variant : "portal";

  if (fullscreen === "true") {
    return (
      <BeyondLoader
        background="surface"
        fullscreen
        label="Previewing full-screen loading"
        size="large"
        variant={activeVariant}
      />
    );
  }

  return (
    <>
      <Section spacing="md" tone="surface">
        <Container>
          <p className="type-label text-accent">Development showcase</p>
          <h1 className="type-page-heading mt-3">Beyond Loader</h1>
          <p className="type-body mt-5 max-w-2xl text-foreground-muted">
            Three collection-led loading directions for RA & RA. Beyond Portal
            is the selected global default; the alternatives remain here for
            comparison and future campaign use.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            {loaderVariants.map((loaderVariant) => (
              <Link
                key={loaderVariant.value}
                className={buttonStyles({ variant: "secondary" })}
                href={`/development/journey-loader?fullscreen=true&variant=${loaderVariant.value}`}
              >
                Preview {loaderVariant.name}
              </Link>
            ))}
          </div>
        </Container>
      </Section>
      <Section aria-labelledby="loader-directions-heading" spacing="md">
        <Container>
          <h2 className="type-section-heading" id="loader-directions-heading">
            Brand directions
          </h2>
          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {loaderVariants.map((loaderVariant) => (
              <article
                key={loaderVariant.value}
                className="overflow-hidden rounded-[var(--radius-panel)] border border-border bg-surface"
              >
                <BeyondLoader
                  background="surface"
                  label={`Loading ${loaderVariant.name} preview`}
                  size="medium"
                  variant={loaderVariant.value}
                />
                <div className="border-t border-border p-5">
                  <h3 className="font-serif text-2xl">{loaderVariant.name}</h3>
                  <p className="mt-2 text-sm leading-6 text-foreground-muted">
                    {loaderVariant.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </Section>
      <Section aria-labelledby="loader-key-art-heading" spacing="md" tone="muted">
        <Container>
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div>
              <p className="type-label text-accent">Generated art direction</p>
              <h2 className="type-section-heading mt-3" id="loader-key-art-heading">
                Beyond Portal key art
              </h2>
              <p className="type-body mt-4 max-w-xl text-foreground-muted">
                A high-detail visual reference combining the eclipse, twin lunar
                fragments, calibrated timeline and central threshold. The live
                animation uses clean SVG geometry for faster loading and sharper
                rendering.
              </p>
            </div>
            <div className="relative aspect-square overflow-hidden rounded-[var(--radius-panel)] bg-black">
              <Image
                alt="Beyond Portal concept: twin lunar crescents crossed by an illuminated timeline and vertical threshold"
                className="object-contain p-8"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                src="/brand/loader/beyond-portal-concept.png"
              />
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
