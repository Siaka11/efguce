'use client';

// Top-level error boundary — App Router renders this when any descendant
// route throws during render. `reset` re-attempts to render the segment.
import { Button, Container, Stack, Typography } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Container maxWidth="sm" sx={{ py: 12 }} data-testid="error-page">
      <Stack spacing={3} alignItems="center" textAlign="center">
        <Typography variant="h4">Une erreur est survenue</Typography>
        <Typography color="text.secondary">{error.message || 'Erreur inattendue.'}</Typography>
        {error.digest && (
          <Typography variant="caption" color="text.secondary">
            Référence : {error.digest}
          </Typography>
        )}
        <Button startIcon={<RefreshIcon />} onClick={reset} variant="contained" data-testid="error-retry">
          Réessayer
        </Button>
      </Stack>
    </Container>
  );
}
