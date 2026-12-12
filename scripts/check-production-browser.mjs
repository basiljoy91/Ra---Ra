import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const baseUrl = process.env.RA_TEST_BASE_URL ?? "http://localhost:3100";
const origin = new URL(baseUrl).origin;
const chromeCandidates = [
  process.env.CHROME_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  process.env.LOCALAPPDATA
    ? path.join(process.env.LOCALAPPDATA, "Google", "Chrome", "Application", "chrome.exe")
    : undefined,
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);
const chromePath = chromeCandidates.find((candidate) => fs.existsSync(candidate));

assert.ok(chromePath, "Chrome or Chromium is required for browser regression checks.");

const publicRoutes = [
  "/",
  "/about",
  "/cart",
  "/collections/beyond",
  "/contact",
  "/cookie-einstellungen",
  "/faq",
  "/impressum",
  "/journal",
  "/journal/beyond-time",
  "/privacy",
  "/products/beyond-time",
  "/returns",
  "/shipping",
  "/size-guide",
  "/terms",
  "/widerruf",
];
const viewportWidths = [320, 375, 768, 1024, 1440, 1600];
const temporaryProfile = fs.mkdtempSync(path.join(os.tmpdir(), "ra-browser-regression-"));
const chrome = spawn(
  chromePath,
  [
    "--headless=new",
    "--disable-background-networking",
    "--disable-component-update",
    "--disable-default-apps",
    "--disable-extensions",
    "--disable-gpu",
    "--no-default-browser-check",
    "--no-first-run",
    "--remote-debugging-port=0",
    `--user-data-dir=${temporaryProfile}`,
    "about:blank",
  ],
  { stdio: ["ignore", "ignore", "pipe"], windowsHide: true },
);

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function getDebuggerUrl() {
  return new Promise((resolve, reject) => {
    let stderr = "";
    const timeout = setTimeout(
      () => reject(new Error(`Chrome did not expose DevTools. ${stderr}`)),
      15_000,
    );

    chrome.stderr.setEncoding("utf8");
    chrome.stderr.on("data", (chunk) => {
      stderr += chunk;
      const match = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/u);
      if (!match) return;
      clearTimeout(timeout);
      resolve(match[1]);
    });
    chrome.once("exit", (code) => {
      clearTimeout(timeout);
      reject(new Error(`Chrome exited before DevTools was ready (code ${code}). ${stderr}`));
    });
  });
}

class CdpClient {
  constructor(socket) {
    this.socket = socket;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
    socket.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      if (message.id) {
        const pending = this.pending.get(message.id);
        if (!pending) return;
        this.pending.delete(message.id);
        if (message.error) pending.reject(new Error(message.error.message));
        else pending.resolve(message.result);
        return;
      }
      for (const listener of this.listeners.get(message.method) ?? []) {
        listener(message.params ?? {}, message.sessionId);
      }
    });
  }

  on(method, listener) {
    const listeners = this.listeners.get(method) ?? [];
    listeners.push(listener);
    this.listeners.set(method, listeners);
  }

  send(method, params = {}, sessionId) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
  }
}

async function connectCdp(url) {
  const socket = new WebSocket(url);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  return new CdpClient(socket);
}

let client;

try {
  client = await connectCdp(await getDebuggerUrl());
  const { targetId } = await client.send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await client.send("Target.attachToTarget", {
    targetId,
    flatten: true,
  });
  const browserMessages = [];

  client.on("Runtime.consoleAPICalled", ({ type, args }) => {
    if (type !== "error" && type !== "warning") return;
    browserMessages.push(
      args.map((argument) => argument.value ?? argument.description ?? "").join(" "),
    );
  });
  client.on("Runtime.exceptionThrown", ({ exceptionDetails }) => {
    browserMessages.push(
      exceptionDetails.exception?.description ?? exceptionDetails.text ?? "Runtime exception",
    );
  });
  client.on("Log.entryAdded", ({ entry }) => {
    if (entry.level === "error" || entry.level === "warning") {
      browserMessages.push(entry.text);
    }
  });

  await Promise.all([
    client.send("Accessibility.enable", {}, sessionId),
    client.send("Log.enable", {}, sessionId),
    client.send("Network.enable", {}, sessionId),
    client.send("Page.enable", {}, sessionId),
    client.send("Runtime.enable", {}, sessionId),
  ]);

  async function evaluate(expression) {
    const response = await client.send(
      "Runtime.evaluate",
      { expression, returnByValue: true, awaitPromise: true, userGesture: true },
      sessionId,
    );
    if (response.exceptionDetails) {
      throw new Error(
        response.exceptionDetails.exception?.description ?? response.exceptionDetails.text,
      );
    }
    return response.result.value;
  }

  async function waitForReady() {
    const deadline = Date.now() + 15_000;
    while (Date.now() < deadline) {
      try {
        if (await evaluate("document.readyState === 'complete'")) {
          await wait(250);
          return;
        }
      } catch {
        // The execution context is replaced during navigation; retry against the new one.
      }
      await wait(100);
    }
    throw new Error("Timed out waiting for the page to become ready.");
  }

  async function navigate(route) {
    const url = new URL(route, baseUrl).href;
    const result = await client.send("Page.navigate", { url }, sessionId);
    assert.equal(result.errorText, undefined, `Navigation failed for ${url}: ${result.errorText}`);
    await waitForReady();
    const pageState = await evaluate(`({
      title: document.title,
      lang: document.documentElement.lang,
      text: (document.querySelector("main")?.innerText ?? "").replace(/\\s+/g, " ").trim(),
      applicationError: document.body.innerText.includes("Application error")
    })`);
    assert.equal(pageState.applicationError, false, `Application error rendered at ${url}`);
    assert.ok(pageState.text.length > 0, `No main content rendered at ${url}`);
    return pageState;
  }

  async function dispatchKey(key, modifiers = 0) {
    const code = key === "Tab" ? "Tab" : key === "Escape" ? "Escape" : key;
    const windowsVirtualKeyCode = key === "Tab" ? 9 : key === "Escape" ? 27 : 0;
    await client.send(
      "Input.dispatchKeyEvent",
      { type: "keyDown", key, code, modifiers, windowsVirtualKeyCode },
      sessionId,
    );
    await client.send(
      "Input.dispatchKeyEvent",
      { type: "keyUp", key, code, modifiers, windowsVirtualKeyCode },
      sessionId,
    );
    await wait(50);
  }

  async function setLocale(locale) {
    await client.send(
      "Network.setCookie",
      {
        name: "ra_locale",
        value: locale,
        url: `${origin}/`,
        path: "/",
        sameSite: "Lax",
        expires: Math.floor(Date.now() / 1000) + 31_536_000,
      },
      sessionId,
    );
    await navigate("/");
    await evaluate(`localStorage.setItem("ra.locale", ${JSON.stringify(locale)})`);
  }

  await client.send(
    "Emulation.setDeviceMetricsOverride",
    { width: 1024, height: 900, deviceScaleFactor: 1, mobile: false },
    sessionId,
  );
  await client.send("Network.clearBrowserCookies", {}, sessionId);
  await navigate("/");
  await evaluate("localStorage.clear()");
  await client.send("Network.clearBrowserCookies", {}, sessionId);
  await navigate("/");

  const initialDialog = await evaluate(`({
    open: Boolean(document.querySelector('[role="dialog"]')),
    title: document.querySelector('[role="dialog"] h2')?.textContent?.trim(),
    active: document.activeElement?.textContent?.replace(/\\s+/g, " ").trim()
  })`);
  assert.equal(initialDialog.open, true);
  assert.equal(initialDialog.title, "Choose your language");
  assert.match(initialDialog.active, /EN\s*English/u);

  const { nodes: accessibilityNodes } = await client.send(
    "Accessibility.getFullAXTree",
    {},
    sessionId,
  );
  assert.ok(
    accessibilityNodes.some(
      (node) => node.role?.value === "dialog" && node.name?.value === "Choose your language",
    ),
    "The language chooser must expose a named dialog to assistive technology.",
  );
  for (const language of ["English", "Deutsch"]) {
    assert.ok(
      accessibilityNodes.some(
        (node) =>
          node.role?.value === "button" &&
          node.name?.value?.toLocaleLowerCase().includes(language.toLocaleLowerCase()),
      ),
      `${language} must be exposed as a button in the accessibility tree.`,
    );
  }

  await dispatchKey("Tab");
  assert.match(
    await evaluate("document.activeElement?.textContent?.replace(/\\s+/g, ' ').trim()"),
    /DE\s*Deutsch/u,
  );
  await dispatchKey("Tab");
  assert.match(
    await evaluate("document.activeElement?.textContent?.replace(/\\s+/g, ' ').trim()"),
    /EN\s*English/u,
  );
  await dispatchKey("Tab", 8);
  assert.match(
    await evaluate("document.activeElement?.textContent?.replace(/\\s+/g, ' ').trim()"),
    /DE\s*Deutsch/u,
  );
  await dispatchKey("Escape");
  assert.equal(await evaluate("Boolean(document.querySelector('[role=dialog]'))"), true);

  await evaluate(`Array.from(document.querySelectorAll("button"))
    .find((button) => button.textContent?.includes("English"))?.click()`);
  for (let attempt = 0; attempt < 30; attempt += 1) {
    if (!(await evaluate("Boolean(document.querySelector('[role=dialog]'))"))) break;
    await wait(100);
  }
  const englishPreference = await evaluate(`({
    dialog: Boolean(document.querySelector('[role="dialog"]')),
    cookie: document.cookie,
    locale: localStorage.getItem("ra.locale"),
    lang: document.documentElement.lang
  })`);
  assert.equal(englishPreference.dialog, false);
  assert.match(englishPreference.cookie, /(?:^|; )ra_locale=en(?:;|$)/u);
  assert.equal(englishPreference.locale, "en");
  assert.equal(englishPreference.lang, "en");

  await client.send("Page.reload", { ignoreCache: true }, sessionId);
  await waitForReady();
  assert.equal(await evaluate("Boolean(document.querySelector('[role=dialog]'))"), false);

  const switchedToGerman = await evaluate(`(() => {
    const button = Array.from(document.querySelectorAll("button"))
      .find((candidate) => candidate.textContent?.trim().toLowerCase() === "de");
    button?.click();
    return Boolean(button);
  })()`);
  assert.equal(switchedToGerman, true, "The persistent German language switch must remain available.");
  for (let attempt = 0; attempt < 30; attempt += 1) {
    if ((await evaluate("document.documentElement.lang")) === "de") break;
    await wait(100);
  }
  const germanPreference = await evaluate(`({
    cookie: document.cookie,
    locale: localStorage.getItem("ra.locale"),
    lang: document.documentElement.lang
  })`);
  assert.match(germanPreference.cookie, /(?:^|; )ra_locale=de(?:;|$)/u);
  assert.equal(germanPreference.locale, "de");
  assert.equal(germanPreference.lang, "de");

  const localeResults = { de: {}, en: {} };
  for (const locale of ["de", "en"]) {
    await setLocale(locale);
    for (const route of publicRoutes) {
      const pageState = await navigate(route);
      assert.equal(pageState.lang, locale, `${route} did not render with lang=${locale}`);
      localeResults[locale][route] = pageState.text;
    }
  }

  for (const route of publicRoutes) {
    assert.notEqual(
      localeResults.de[route],
      localeResults.en[route],
      `${route} rendered identical main content in English and German`,
    );
  }

  await setLocale("en");
  for (const route of ["/", "/journal", "/cart"]) {
    await navigate(route);
    const truthfulControls = await evaluate(`({
      newsletterEmailFields: document.querySelectorAll('main input[type="email"]').length,
      inactiveSaveControls: Array.from(document.querySelectorAll('main button'))
        .filter((button) => /save product|favourites|favorites|produkt speichern|favoriten/i.test(button.getAttribute('aria-label') ?? button.textContent ?? '')).length
    })`);
    assert.equal(
      truthfulControls.newsletterEmailFields,
      0,
      `A public newsletter email field is still visible at ${route}`,
    );
    assert.equal(
      truthfulControls.inactiveSaveControls,
      0,
      `A nonpersistent favourite/save control is still visible at ${route}`,
    );
  }

  const responsiveResults = [];
  for (const width of viewportWidths) {
    await client.send(
      "Emulation.setDeviceMetricsOverride",
      { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 },
      sessionId,
    );
    await navigate("/");
    const layout = await evaluate(`({
      width: window.innerWidth,
      scrollWidth: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
      mainWidth: Math.round(document.querySelector("main")?.getBoundingClientRect().width ?? 0),
      mobileShortcutsVisible: (() => {
        const element = document.querySelector('nav[aria-label="Homepage shortcuts"]');
        return Boolean(element && element.getClientRects().length > 0);
      })(),
      desktopNavigationVisible: (() => {
        const element = document.querySelector('nav[aria-label="Primary navigation"]');
        return Boolean(element && element.getClientRects().length > 0);
      })()
    })`);
    assert.equal(layout.width, width);
    assert.ok(
      layout.scrollWidth <= width + 1,
      `Horizontal overflow at ${width}px: scroll width ${layout.scrollWidth}px`,
    );
    assert.ok(layout.mainWidth > 0 && layout.mainWidth <= width + 1);
    if (width <= 375) {
      assert.equal(layout.mobileShortcutsVisible, true);
      assert.equal(layout.desktopNavigationVisible, false);
    }
    if (width >= 1024) {
      assert.equal(layout.mobileShortcutsVisible, false);
      assert.equal(layout.desktopNavigationVisible, true);
    }
    responsiveResults.push(layout);
  }

  const hydrationMessages = browserMessages.filter((message) =>
    /hydration|hydrated but|server rendered html|did not match/iu.test(message),
  );
  assert.deepEqual(hydrationMessages, [], `Hydration errors: ${hydrationMessages.join("\n")}`);

  console.log(
    JSON.stringify(
      {
        accessibility: "language dialog named, described, focus-trapped, and non-dismissible",
        hydrationErrors: hydrationMessages.length,
        locales: Object.fromEntries(
          Object.entries(localeResults).map(([locale, routes]) => [locale, Object.keys(routes).length]),
        ),
        responsive: responsiveResults,
      },
      null,
      2,
    ),
  );
} finally {
  client?.socket?.close();
  chrome.kill();
  await wait(500);
  try {
    fs.rmSync(temporaryProfile, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 250,
    });
  } catch (error) {
    console.warn(`Could not remove the temporary Chrome profile: ${error.message}`);
  }
}
