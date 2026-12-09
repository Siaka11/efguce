import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import ExchangeListPage from './ExchangeListPage';

// Mock the per-entity TanStack Query hooks: they would otherwise fire real
// network calls. We return an empty page so the DataGrid renders its
// "no rows" state.
vi.mock('@/hooks/use-exchange', () => ({
  useSearchExchanges: () => ({
    data: { content: [], totalElements: 0, totalPages: 0, size: 20, number: 0 },
    isLoading: false,
    isFetching: false,
  }),
  useDeleteExchange: () => ({
    mutate: vi.fn(),
    mutateAsync: vi.fn(),
    isPending: false,
  }),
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

describe('ExchangeListPage', () => {
  it('mounts without crashing and shows the page title', () => {
    renderInProviders(<ExchangeListPage />);
    // The title comes from t('exchange.list.title', '...').
    // Our next-intl mock returns the key, so we accept either the key OR
    // the French fallback rendered via useT()'s fallback path.
    const title = screen.queryByText(
      (content) =>
        content.includes('exchange.list.title')
        || content.includes('Exchanges'),
    );
    expect(title).toBeTruthy();
  });
});
