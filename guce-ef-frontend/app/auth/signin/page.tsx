'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Alert,
  Box,
  Button,
  FilledInput,
  FormControl,
  Link as MuiLink,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useLogin } from '@/hooks/useAuth';
import { useT } from '@/lib/i18n/use-t';
// Language switcher (FR/EN) — emitted only for multi-locale projects so the
// user can pick a language BEFORE signing in (the post-login switcher lives in
// AppHeader, which is unreachable from this public page).
import { LocaleSwitcher } from '@/components/layout/LocaleSwitcher';
// Dev-auth seed-account panel (RFC GUCE-015) — emitted by the `dev-auth`
// generator. Renders nothing unless NEXT_PUBLIC_DEV_AUTH=true AND the backend
// is running under the `dev-auth` Spring profile.
import { DevAuthPanel } from '@/components/auth/DevAuthPanel';

/**
 * GUCE portal signin page — branded split layout.
 *
 *   - Production (Keycloak): the form POSTs to /api/v1/auth/login, which the
 *     Spring AuthController forwards to Keycloak's token endpoint (ROPC grant).
 *     The browser never sees the JWT — the backend writes it into an
 *     httpOnly cookie.
 *   - Local dev (Spring profile `dev-auth`): same endpoint, but
 *     DevAuthController shadows AuthController and signs a JWT in-memory
 *     with a local RSA key. A dedicated dev-auth seed-account panel
 *     (RFC GUCE-015) fetches GET /api/v1/auth/users and self-gates (renders
 *     nothing outside the dev-auth profile or when NEXT_PUBLIC_DEV_AUTH is
 *     unset).
 *
 * Visual: a full-white background with the official GUCE globe (Côte d'Ivoire
 * at the centre of trade flows — public/auth-globe.svg) anchored right, and a
 * centred frosted card floating over it. The frontend has no idea which profile
 * is active; everything is profile-driven on the backend.
 *
 * `useSearchParams()` forces a Suspense boundary during static export (Next.js
 * bails out of prerendering otherwise), so the form lives in an inner
 * component wrapped by the default export below.
 */

// Palette de marque de la page de connexion — alignée sur la maquette
// officielle du portail GUCE (vert forêt + ambre). Volontairement distincte
// du thème applicatif (`@guce/ui/theme`) : la page de login est un point
// d'entrée brandé à part entière.
const GUCE_GREEN = '#0B5D1E';
const GUCE_GREEN_DARK = '#063D17';
const GUCE_ORANGE = '#F39200';
const GUCE_ORANGE_DARK = '#D97E00';
const FIELD_BG = '#ECECEC';

const fieldSx = {
  bgcolor: FIELD_BG,
  borderRadius: 2,
  '&:hover': { bgcolor: FIELD_BG },
  '&.Mui-focused': { bgcolor: FIELD_BG },
};

/**
 * Sanitise the `callbackUrl` query param: only same-origin, absolute-path
 * targets (`/foo`) are honoured. Protocol-relative (`//evil.com`) and absolute
 * URLs (`https://evil.com`) are rejected to prevent open-redirect abuse — an
 * attacker must never be able to bounce a freshly-authenticated user off-site.
 */
function safeCallbackUrl(raw: string | null): string {
  if (raw && raw.startsWith('/') && !raw.startsWith('//')) {
    return raw;
  }
  return '/dashboard';
}

function SignInForm() {
  const t = useT();
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = safeCallbackUrl(params.get('callbackUrl'));

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const login = useLogin();

  const submit = async (u: string, p: string) => {
    setError(null);
    try {
      await login.mutateAsync({ username: u, password: p });
      router.replace(callbackUrl);
      router.refresh();
    } catch {
      setError(t('signin.invalidCredentials', 'Identifiants invalides.'));
    }
  };

  return (
    <Box sx={{ position: 'relative', minHeight: '100vh', overflow: 'hidden', bgcolor: '#ffffff' }}>
      {/* Split background: light panel (left) + GUCE globe illustration (right).
          Decorative only — hidden from assistive tech. The globe is hidden on
          small screens where the card takes the full width. */}
      <Box aria-hidden sx={{ position: 'absolute', inset: 0, display: { xs: 'none', md: 'flex' } }}>
        <Box sx={{ flexBasis: '34%', flexShrink: 0, bgcolor: '#ffffff' }} />
        <Box
          sx={{
            flexGrow: 1,
            bgcolor: '#fff',
            backgroundImage: 'url(/auth-globe.svg)',
            backgroundRepeat: 'no-repeat',
            backgroundSize: 'contain',
            backgroundPosition: 'right center',
          }}
        />
      </Box>

      {/* Floating card */}
      <Box
        sx={{
          position: 'relative',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: { xs: 2, md: 0 },
        }}
      >
        <Paper
          elevation={10}
          sx={{
            width: '100%',
            maxWidth: 560,
            borderRadius: 5,
            p: { xs: 3, sm: 5 },
            bgcolor: 'rgba(255, 255, 255, 0.80)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
          }}
        >
          <Stack spacing={3}>
            <Box>
              <Typography
                variant="h4"
                component="h1"
                sx={{ fontWeight: 800, color: GUCE_GREEN, mb: 1.5, letterSpacing: '-0.01em' }}
              >
                {t('signin.title', 'Connexion aux services GUCE')}
              </Typography>
              <Typography color="text.secondary">
                {t('signin.intro', 'Pour accéder aux services GUCE, vous devez être un utilisateur enregistré dans le portail GUCE. Veuillez saisir vos paramètres de connexion ci-dessous.')}
              </Typography>
            </Box>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void submit(username, password);
              }}
            >
              <Stack spacing={2.5}>
                <FormControl variant="filled" fullWidth>
                  <Typography
                    component="label"
                    htmlFor="signin-username"
                    sx={{ fontWeight: 700, mb: 0.75, color: 'text.primary' }}
                  >
                    {t('signin.username', 'Utilisateur')}
                  </Typography>
                  <FilledInput
                    id="signin-username"
                    inputProps={{ 'data-testid': 'signin-username' }}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    autoFocus
                    autoComplete="username"
                    disableUnderline
                    placeholder="siaka@gce.gouv.ci"
                    sx={fieldSx}
                  />
                </FormControl>

                <FormControl variant="filled" fullWidth>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 0.75 }}>
                    <Typography component="label" htmlFor="signin-password" sx={{ fontWeight: 700, color: 'text.primary' }}>
                      {t('signin.password', 'Mot de passe')}
                    </Typography>
                    {/* TODO: point at the portal password-reset URL. */}
                    <MuiLink href="#" underline="hover" sx={{ color: GUCE_GREEN, fontWeight: 600, fontSize: '0.85rem' }}>
                      {t('signin.forgotPassword', 'Mot de passe oublié')}
                    </MuiLink>
                  </Box>
                  <FilledInput
                    id="signin-password"
                    inputProps={{ 'data-testid': 'signin-password' }}
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    disableUnderline
                    sx={fieldSx}
                  />
                </FormControl>

                {error && <Alert severity="error">{error}</Alert>}

                <Button
                  type="submit"
                  data-testid="signin-submit"
                  fullWidth
                  variant="contained"
                  size="large"
                  endIcon={login.isPending ? undefined : <ArrowForwardIcon />}
                  disabled={login.isPending}
                  sx={{
                    bgcolor: GUCE_GREEN,
                    borderRadius: 999,
                    py: 1.5,
                    fontWeight: 700,
                    textTransform: 'none',
                    boxShadow: 'none',
                    '&:hover': { bgcolor: GUCE_GREEN_DARK, boxShadow: 'none' },
                  }}
                >
                  {login.isPending ? t('signin.submitting', 'Connexion…') : t('signin.submit', 'Connexion')}
                </Button>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                  {/* Language switcher (FR/EN) — aligned with the account-request
                      action so it sits in the form footer rather than stretching
                      the top of the card. */}
                  <Box data-testid="signin-locale" sx={{ display: 'inline-flex' }}>
                    <LocaleSwitcher />
                  </Box>
                  {/* TODO: point at the portal account-request URL. */}
                  <Button
                    component="a"
                    href="#"
                    variant="contained"
                    sx={{
                      bgcolor: GUCE_ORANGE,
                      color: '#fff',
                      borderRadius: 999,
                      px: 3,
                      fontWeight: 700,
                      textTransform: 'none',
                      boxShadow: 'none',
                      '&:hover': { bgcolor: GUCE_ORANGE_DARK, boxShadow: 'none' },
                    }}
                  >
                    {t('signin.requestAccount', 'Demande de compte')}
                  </Button>
                </Box>
              </Stack>
            </form>

            <Typography variant="caption" align="center" color="text.secondary">
              {t('signin.rights', 'GUCE CI. Tous droits réservés.')}
            </Typography>

            {/* Dev-auth shortcut panel — RFC GUCE-015. Self-gating: renders
                nothing outside the dev-auth profile. Clicking a seed account
                pre-fills the form below (username + password); the user then
                submits with the Connexion button. */}
            <DevAuthPanel
              onFill={(u) => {
                setUsername(u.username);
                setPassword(u.username);
              }}
            />
          </Stack>
        </Paper>
      </Box>
    </Box>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={null}>
      <SignInForm />
    </Suspense>
  );
}
