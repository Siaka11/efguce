import { Button, Container, Stack, Typography } from '@mui/material';
import LockIcon from '@mui/icons-material/Lock';

export default function ForbiddenPage() {
  return (
    <Container maxWidth="sm" sx={{ py: 12 }} data-testid="forbidden-page">
      <Stack spacing={3} alignItems="center" textAlign="center">
        <LockIcon sx={{ fontSize: 96, color: 'text.secondary' }} />
        <Typography variant="h4">Accès refusé</Typography>
        <Typography color="text.secondary">
          Vous n&apos;avez pas les droits nécessaires pour accéder à cette ressource.
        </Typography>
        <Button href="/dashboard" variant="contained" data-testid="forbidden-home">
          Retour au tableau de bord
        </Button>
      </Stack>
    </Container>
  );
}
