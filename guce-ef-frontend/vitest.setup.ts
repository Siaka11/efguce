import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

afterEach(() => {
  cleanup();
});

// `next/navigation` ships an "import.meta.env"-style runtime check that
// isn't present under jsdom. We stub the hooks tests rely on so the
// imports don't blow up at module-load time. Tests that need different
// behaviour can override these with vi.mocked(...).
vi.mock('next/navigation', () => {
  const router = {
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    prefetch: vi.fn(),
  };
  return {
    useRouter: () => router,
    usePathname: () => '/',
    useParams: <T extends Record<string, string> = Record<string, string>>() => ({} as T),
    useSearchParams: () => new URLSearchParams(),
    redirect: vi.fn(),
    notFound: vi.fn(),
  };
});

// next-intl's `useTranslations` requires an Intl context that we don't set
// up for unit tests; return the key as the translation so assertions can
// match on either keys or fallback strings.
vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
  NextIntlClientProvider: ({ children }: { children: React.ReactNode }) => children,
}));
