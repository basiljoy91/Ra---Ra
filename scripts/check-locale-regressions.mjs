import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import test from "node:test";

import ts from "typescript";

const require = createRequire(import.meta.url);
const root = process.cwd();

function compileCommonJs(file, requireOverride = require) {
  const source = fs.readFileSync(file, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      esModuleInterop: true,
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
    fileName: file,
  });
  const compiledModule = { exports: {} };
  const evaluate = new Function("exports", "module", "require", outputText);
  evaluate(compiledModule.exports, compiledModule, requireOverride);
  return compiledModule.exports;
}

const catalogPath = path.join(root, "src", "i18n", "catalog.ts");
const providerPath = path.join(
  root,
  "src",
  "components",
  "i18n",
  "locale-provider.client.tsx",
);
const layoutPath = path.join(root, "src", "app", "layout.tsx");
const catalog = compileCommonJs(catalogPath);
const config = {
  isAppLocale: (value) => value === "en" || value === "de",
  localeCookieName: "ra_locale",
  localeStorageKey: "ra.locale",
};
const provider = compileCommonJs(providerPath, (specifier) => {
  if (specifier === "@/components/i18n/language-choice-dialog") {
    return { LanguageChoiceDialog: () => null };
  }
  if (specifier === "@/i18n/catalog") return catalog;
  if (specifier === "@/i18n/config") return config;
  if (specifier === "next/navigation") return { useRouter: () => ({ refresh() {} }) };
  return require(specifier);
});

test("catalog translates in both directions without changing unknown commerce text", () => {
  assert.equal(catalog.translateCustomerText("The four designs", "de"), "Die vier Designs");
  assert.equal(catalog.translateCustomerText("Die vier Designs", "en"), "The four designs");
  assert.equal(catalog.translateCustomerText("€149.00", "de"), "€149.00");
  assert.equal(catalog.translateCustomerText("Loading RA & RA", "de"), "RA & RA wird geladen");
});

test("locale rendering translates text and accessible names before markup is produced", () => {
  const React = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  const tree = React.createElement(
    "main",
    null,
    React.createElement("h1", null, "The four designs"),
    React.createElement("button", { "aria-label": "Change language" }, "Language"),
    React.createElement("code", null, "The four designs"),
  );

  const firstRender = renderToStaticMarkup(provider.localizeReactNode(tree, "de"));
  const hydrationRender = renderToStaticMarkup(provider.localizeReactNode(tree, "de"));

  assert.equal(firstRender, hydrationRender);
  assert.match(firstRender, />Die vier Designs</u);
  assert.match(firstRender, /aria-label="Sprache ändern"/u);
  assert.match(firstRender, /<code>The four designs<\/code>/u);
});

test("provider keeps the initial locale hydration-safe and never walks the DOM", () => {
  const providerSource = fs.readFileSync(providerPath, "utf8");
  const layoutSource = fs.readFileSync(layoutPath, "utf8");

  for (const forbiddenApi of ["createTreeWalker", "MutationObserver", "querySelectorAll"]) {
    assert.equal(
      providerSource.includes(forbiddenApi),
      false,
      `${forbiddenApi} must not be used for translation`,
    );
  }

  assert.match(providerSource, /useState<AppLocale>\(initialLocale\)/u);
  assert.match(providerSource, /<LocalizedContent>\{children\}<\/LocalizedContent>/u);
  assert.match(layoutSource, /lang=\{initialLocale\}/u);
  assert.match(layoutSource, /data-locale=\{initialLocale\}/u);
});

test("public loading fallbacks render inside an explicit locale boundary", () => {
  const loadingFiles = [
    path.join(root, "src", "app", "loading.tsx"),
    path.join(root, "src", "app", "cart", "loading.tsx"),
    path.join(root, "src", "app", "products", "[productHandle]", "loading.tsx"),
  ];

  for (const file of loadingFiles) {
    const source = fs.readFileSync(file, "utf8");
    assert.match(source, /<LocalizedContent>/u, `${file} must localize its streamed fallback`);
  }
});
