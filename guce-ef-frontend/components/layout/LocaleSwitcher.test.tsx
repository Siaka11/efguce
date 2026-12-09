import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { LocaleSwitcher } from './LocaleSwitcher';

const refreshMock = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: refreshMock }),
}));

let mockedLocale = 'fr';
vi.mock('next-intl', () => ({
  useLocale: () => mockedLocale,
}));

vi.mock('@/lib/i18n/use-t', () => ({
  useT: () => (key: string, fallback?: string) => fallback ?? key,
}));

describe('LocaleSwitcher', () => {
  beforeEach(() => {
    refreshMock.mockClear();
    document.cookie.split(';').forEach((c) => {
      const eq = c.indexOf('=');
      const name = eq > -1 ? c.slice(0, eq).trim() : c.trim();
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
    });
    mockedLocale = 'fr';
  });

  afterEach(() => {
    refreshMock.mockClear();
  });

  it('renders every declared locale in the menu', () => {
    render(<LocaleSwitcher />);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('menuitem', { name: new RegExp('fr', 'i') })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: new RegExp('en', 'i') })).toBeInTheDocument();
  });

  it('writes the NEXT_LOCALE cookie and calls router.refresh on selection', () => {
    render(<LocaleSwitcher />);
    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByRole('menuitem', { name: new RegExp('en', 'i') }));

    expect(document.cookie).toContain('NEXT_LOCALE=en');
    expect(refreshMock).toHaveBeenCalledTimes(1);
  });

  it('does NOT refresh when the active locale is re-selected', () => {
    render(<LocaleSwitcher />);
    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByRole('menuitem', { name: new RegExp('fr', 'i') }));

    expect(refreshMock).not.toHaveBeenCalled();
  });

  it('marks the active locale with a check', () => {
    render(<LocaleSwitcher />);
    fireEvent.click(screen.getByRole('button'));
    const active = screen.getByRole('menuitem', { name: new RegExp('fr', 'i') });
    expect(active).toHaveAttribute('aria-selected', 'true');
  });
});
