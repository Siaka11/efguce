import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import ExchangeFormPage from './ExchangeFormPage';

// Mock the per-entity TanStack Query hooks the form calls on mount: the record
// loader (useExchangeById), the create/update mutations, plus the reference-options
// and child-collection hooks. A single generic Proxy stub covers every named
// export — the smoke test only asserts the page mounts, so each hook returns an
// inert result (no real network call), and new hooks are covered automatically.
vi.mock('@/hooks/use-exchange', () => new Proxy({}, {
  get: () => () => ({ data: undefined, isLoading: false, isPending: false, mutate: vi.fn(), mutateAsync: vi.fn() }),
}));

function renderInProviders(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <ThemeProvider theme={createTheme()}>
        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="fr">
          {ui}
        </LocalizationProvider>
      </ThemeProvider>
    </QueryClientProvider>,
  );
}

describe('ExchangeFormPage', () => {
  it('mounts without crashing in create mode', () => {
    // No `id` in useParams() → form page enters create mode (per the
    // mock in vitest.setup.ts that returns an empty params object).
    expect(() => renderInProviders(<ExchangeFormPage />)).not.toThrow();
  });
});
