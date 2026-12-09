import { getTranslations } from 'next-intl/server';
import { api } from '@/lib/api-client';
import { Box, Card, CardContent, Grid, Typography } from '@mui/material';

interface MeResponse {
  username: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  roles: string[];
}

// Dashboard — RSC. Greets the user by calling /api/v1/auth/me server-side
// with the session cookie forwarded by `lib/api-client.ts`. The
// `(authenticated)` layout already enforced the cookie's presence; this
// call is the source of truth for the displayed name.
export default async function DashboardPage() {
  const t = await getTranslations('dashboard');
  let userName = 'utilisateur';
  try {
    const me = await api.get<MeResponse>('/api/v1/auth/me');
    userName = [me.firstName, me.lastName].filter(Boolean).join(' ')
      || me.email
      || me.username
      || userName;
  } catch {
    // Cookie was valid for the layout's check but expired between then and
    // now — leave the default greeting; the next click will hit the
    // middleware's redirect.
  }

  return (
    <Box data-testid="dashboard-page">
      <Typography variant="h4" sx={{ mb: 1 }}>
        {t('welcome', { name: userName, default: `Bienvenue, ${userName}` })}
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        {t('subtitle', { default: "Vue d'ensemble de votre espace guce-ef." })}
      </Typography>

      <Grid container spacing={3}>
        <Grid size={12}>
          <Card>
            <CardContent>
              <Typography color="text.secondary">
                Aucune entité déclarée dans `guce-config.yml`. Ajoutez un bloc `entities` puis régénérez.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
