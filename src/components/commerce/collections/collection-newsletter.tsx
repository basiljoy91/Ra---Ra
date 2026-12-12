import { NewsletterForm } from "@/components/forms/newsletter/newsletter-form";
import styles from "@/components/commerce/collections/collection-shop.module.css";
import { Container } from "@/components/layout/container";
import { editorialHomepage } from "@/config/editorial-homepage";
import { submitNewsletterSignup } from "@/features/newsletter/newsletter-signup";
import { AnimatedEclipseText } from "@/components/ui/animated-eclipse-text";

export function CollectionNewsletter() {
  const config = editorialHomepage.newsletter;

  return (
    <section className={styles.newsletter} aria-labelledby="shop-newsletter-title">
      <Container className={styles.newsletterInner}>
        <div>
          <h2 id="shop-newsletter-title"><AnimatedEclipseText text={config.heading} /></h2>
          <p>{config.description}</p>
        </div>
        <NewsletterForm action={submitNewsletterSignup} config={config} variant="editorial" />
      </Container>
    </section>
  );
}
