"use client";

import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";

import { LanguageChoiceDialog } from "@/components/i18n/language-choice-dialog";
import {
  type AppLocale,
  isAppLocale,
  localeCookieName,
  localeStorageKey,
} from "@/i18n/config";
import { translateCustomerText } from "@/i18n/catalog";

type LocaleContextValue = {
  locale: AppLocale;
  setLocale: (locale: AppLocale) => void;
  translate: (value: string) => string;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);
const FALLBACK_LOCALE_CONTEXT: LocaleContextValue = {
  locale: "en",
  setLocale: () => undefined,
  translate: (value) => value,
};

const TRANSLATABLE_PROPS = new Set([
  "alt",
  "answer",
  "aria-description",
  "aria-label",
  "caption",
  "category",
  "consentText",
  "content",
  "description",
  "emailLabel",
  "emailPlaceholder",
  "error",
  "eyebrow",
  "heading",
  "intro",
  "label",
  "lead",
  "message",
  "pendingLabel",
  "placeholder",
  "privacyLabel",
  "question",
  "quote",
  "shortDescription",
  "submitLabel",
  "subtitle",
  "text",
  "title",
]);

const NON_TRANSLATED_ELEMENTS = new Set(["code", "noscript", "pre", "script", "style"]);

type LocalizableElementProps = Record<string, unknown> & { children?: ReactNode };

export function localizeReactNode(node: ReactNode, locale: AppLocale): ReactNode {
  if (typeof node === "string") return translateCustomerText(node, locale);

  if (!isValidElement<LocalizableElementProps>(node)) {
    if (Array.isArray(node)) {
      return Children.map(node, (child) => localizeReactNode(child, locale));
    }
    return node;
  }

  const element = node as ReactElement<LocalizableElementProps>;
  const props = element.props;
  if (props["data-no-translate"] !== undefined) return element;
  if (typeof element.type === "string" && NON_TRANSLATED_ELEMENTS.has(element.type)) {
    return element;
  }

  const localizedProps: LocalizableElementProps = {};
  let changed = false;

  if (props.children !== undefined) {
    const children = localizeReactNode(props.children, locale);
    if (children !== props.children) {
      localizedProps.children = children;
      changed = true;
    }
  }

  for (const [name, value] of Object.entries(props)) {
    if (!TRANSLATABLE_PROPS.has(name) || typeof value !== "string") continue;
    const translated = translateCustomerText(value, locale);
    if (translated !== value) {
      localizedProps[name] = translated;
      changed = true;
    }
  }

  return changed ? cloneElement(element, localizedProps) : element;
}

export function LocalizedContent({ children }: { children: ReactNode }) {
  const { locale } = useLocale();
  return localizeReactNode(children, locale);
}

export function LocaleProvider({
  children,
  initialLocale,
  hasStoredPreference,
}: {
  children: ReactNode;
  initialLocale: AppLocale;
  hasStoredPreference: boolean;
}) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<AppLocale>(initialLocale);
  const [preferenceResolved, setPreferenceResolved] = useState(hasStoredPreference);

  const setLocale = useCallback((nextLocale: AppLocale) => {
    setLocaleState(nextLocale);
    setPreferenceResolved(true);
    document.cookie = `${localeCookieName}=${nextLocale}; path=/; max-age=31536000; samesite=lax`;
    window.localStorage.setItem(localeStorageKey, nextLocale);
    router.refresh();
  }, [router]);

  useEffect(() => {
    if (hasStoredPreference) return;

    const storedLocale = window.localStorage.getItem(localeStorageKey);
    if (!isAppLocale(storedLocale)) return;

    document.cookie = `${localeCookieName}=${storedLocale}; path=/; max-age=31536000; samesite=lax`;
    const frame = window.requestAnimationFrame(() => {
      setLocaleState(storedLocale);
      setPreferenceResolved(true);
      router.refresh();
    });

    return () => window.cancelAnimationFrame(frame);
  }, [hasStoredPreference, router]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dataset.locale = locale;
    document.title = document.title
      .split(" · ")
      .map((part) => translateCustomerText(part, locale))
      .join(" · ");
  }, [locale]);

  const translate = useCallback(
    (value: string) => translateCustomerText(value, locale),
    [locale],
  );
  const value = useMemo(
    () => ({ locale, setLocale, translate }),
    [locale, setLocale, translate],
  );

  return (
    <LocaleContext.Provider value={value}>
      <LocalizedContent>{children}</LocalizedContent>
      <LanguageChoiceDialog
        onChoose={setLocale}
        open={!preferenceResolved}
      />
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const value = useContext(LocaleContext);
  return value ?? FALLBACK_LOCALE_CONTEXT;
}

export function useLocalizedContent(): (node: ReactNode) => ReactNode {
  const { locale } = useLocale();
  return useCallback(
    (node: ReactNode) => localizeReactNode(node, locale),
    [locale],
  );
}
