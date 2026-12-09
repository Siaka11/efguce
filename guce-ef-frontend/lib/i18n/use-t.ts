'use client';

import { useTranslations } from 'next-intl';

// Wrapper around next-intl's useTranslations that supports a `(key, fallback)`
// signature. The legacy templates were written against react-i18next's
// `t(key, fallback)` semantics — rather than rewriting every call site to
// pre-populate every key in messages/fr.json, this wrapper lets templates
// supply an inline French default. Missing keys silently return the fallback.
//
// IMPORTANT — why we probe with `t.has()` / `t.raw()` instead of calling `t()`
// and inspecting the result: next-intl's `t()` invokes its `onError` handler
// (which `console.error`s MISSING_MESSAGE / INSUFFICIENT_PATH) as a *side
// effect*, BEFORE returning its own fallback string. Catching the return value
// — as an earlier version did — cannot suppress that side effect, so every
// templated key without a catalogue entry spammed the console on each render
// even though the French fallback rendered correctly. `t.has()` and `t.raw()`
// never trigger `onError`, so probing first keeps the console clean while
// preserving the exact same fallback behaviour.
//
// Use cases:
//   const t = useT();
//   t('booking.title')                           // standard
//   t('booking.list.empty', 'Aucun résultat.')   // with fallback
//   t('booking.count', 'Nombre : {n}', { n: 3 }) // with values
//
// For Server Components, prefer `getTranslations()` from 'next-intl/server'.
export function useT() {
  const t = useTranslations();
  return (key: string, fallback?: string, values?: Record<string, string | number | Date>): string => {
    try {
      // Absent key, or a key pointing at a namespace (object) rather than a
      // leaf string → use the inline fallback without ever calling `t()`
      // (which is what emits the console error). The `!t.has(key)` short-circuit
      // also guards `t.raw(key)` from firing MISSING_MESSAGE for absent keys.
      if (!t.has(key) || typeof t.raw(key) !== 'string') {
        return fallback ?? key;
      }
      const result = values ? t(key, values) : t(key);
      return typeof result === 'string' ? result : String(result);
    } catch {
      return fallback ?? key;
    }
  };
}
