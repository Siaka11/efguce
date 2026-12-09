import { getRequestConfig } from 'next-intl/server';
import { cookies } from 'next/headers';
import fs from 'node:fs';
import path from 'node:path';

// Supported locales — frozen at generation time from the YAML `i18n.locales`
// block (defaults to `['fr']` when omitted). `DEFAULT_LOCALE` is served when
// no `NEXT_LOCALE` cookie is set; the LocaleSwitcher writes the cookie and
// calls `router.refresh()` to re-render RSC with the new locale.
const SUPPORTED_LOCALES = ['fr', 'en'] as const;
type Locale = typeof SUPPORTED_LOCALES[number];
const DEFAULT_LOCALE: Locale = 'fr';

// Per-locale cache — Next.js standalone runs in long-lived Node processes
// so re-reading per request would be waste. Each locale is computed once
// on first access and reused for the lifetime of the process.
const cachedMessages = new Map<Locale, Record<string, unknown>>();

function loadMessages(locale: Locale): Record<string, unknown> {
  const hit = cachedMessages.get(locale);
  if (hit) return hit;

  const messagesDir = path.join(process.cwd(), 'messages');

  // Global bundle: messages/<locale>.json (cross-cutting UI strings).
  const globalPath = path.join(messagesDir, `${locale}.json`);
  const merged: Record<string, unknown> = JSON.parse(fs.readFileSync(globalPath, 'utf8'));

  // Per-entity bundles: messages/entities/<entity-kebab>.<locale>.json. Each
  // file is shaped `{ entityCamel: { ... } }` so naive Object.assign merges
  // them at the top level without collisions (entity camel names are unique).
  // The locale suffix lets us co-locate every locale's entity bundles in
  // the same folder without filename collisions.
  const entitiesDir = path.join(messagesDir, 'entities');
  if (fs.existsSync(entitiesDir)) {
    const suffix = `.${locale}.json`;
    for (const file of fs.readdirSync(entitiesDir)) {
      if (!file.endsWith(suffix)) continue;
      const bundle = JSON.parse(fs.readFileSync(path.join(entitiesDir, file), 'utf8'));
      Object.assign(merged, bundle);
    }
  }

  cachedMessages.set(locale, merged);
  return merged;
}

/**
 * Resolves the active locale from the `NEXT_LOCALE` cookie, falling back to
 * `DEFAULT_LOCALE` when missing or holding an unsupported value.
 *
 * The cookie is written client-side by the `LocaleSwitcher` (plain
 * `document.cookie` write + `router.refresh()`) — no Server Action needed
 * since the value is non-sensitive and the validation happens here on every
 * RSC pass.
 */
async function resolveLocale(): Promise<Locale> {
  try {
    const store = await cookies();
    const raw = store.get('NEXT_LOCALE')?.value;
    if (raw && (SUPPORTED_LOCALES as readonly string[]).includes(raw)) {
      return raw as Locale;
    }
  } catch {
    // `cookies()` throws when called outside a request scope (e.g. during
    // build-time prefetch). Falling back is the right behaviour.
  }
  return DEFAULT_LOCALE;
}

export default getRequestConfig(async () => {
  const locale = await resolveLocale();
  return {
    locale,
    messages: loadMessages(locale),
    timeZone: 'Africa/Abidjan',
    now: new Date(),
  };
});
