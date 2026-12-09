import { Button, Container, Stack, Typography } from '@mui/material';

// Catches any unmatched route across the App Router tree.
export default function NotFound() {
  return (
    <Container maxWidth="sm" sx={{ py: 12 }} data-testid="not-found-page">
      <Stack spacing={3} alignItems="center" textAlign="center">
        <Typography variant="h1" sx={{ fontSize: '6rem', fontWeight: 700, color: 'text.secondary' }}>
          404
        </Typography>
        <Typography variant="h5">Page introuvable</Typography>
        <Typography color="text.secondary">
          La page que vous cherchez n&apos;existe pas ou a été déplacée.
        </Typography>
        <Button href="/" variant="contained" data-testid="not-found-home">
          Retour à l&apos;accueil
        </Button>
      </Stack>
    </Container>
  );
}
