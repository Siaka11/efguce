'use client';

import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
// LocaleSwitcher migré dans `@guce/ui/common` — RFC GUCE-009 lot B5.
// Le générateur émet ce wrapper minimaliste qui injecte le hook
// next-intl (`useLocale`) et le hook next/navigation (`useRouter`) dans
// le composant de présentation pur de la lib.
import { LocaleSwitcher as LibLocaleSwitcher } from '@guce/ui/common';

// Frozen at generation time from the YAML `i18n.locales` block.
const LOCALES: ReadonlyArray<{ code: string; label: string }> = [
  { code: 'fr', label: 'Français' },
  { code: 'en', label: 'English' }
];

// 1 year in seconds — long enough to feel persistent, short enough that
// expired cookies eventually re-fall-back to `DEFAULT_LOCALE`.
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

export function LocaleSwitcher() {
  const router = useRouter();
  const activeLocale = useLocale();

  const handleSwitch = (next: string) => {
    document.cookie = `NEXT_LOCALE=${encodeURIComponent(next)}; path=/; max-age=${COOKIE_MAX_AGE_SECONDS}; samesite=lax`;
    router.refresh();
  };

  return (
    <LibLocaleSwitcher
      locales={LOCALES}
      activeLocale={activeLocale}
      onSwitch={handleSwitch}
    />
  );
}
