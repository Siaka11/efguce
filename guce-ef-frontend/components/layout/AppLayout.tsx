'use client';

import { Box } from '@mui/material';
import { AppFooter } from '@guce/ui/layout';
import { useT } from '@/lib/i18n/use-t';
import { TopHeader } from './TopHeader';
import { AppHeader } from './AppHeader';
import { Sidebar } from './Sidebar';
// Persistent dev-auth environment banner (RFC GUCE-015). Self-gating on
// NEXT_PUBLIC_DEV_AUTH — paints nothing in a production build.
import { DevAuthBanner } from '@/components/auth/DevAuthBanner';

/**
 * Shell authentifié du portail GUCE (design Trade TVF) :
 *   [bandeau environnement] → header sticky (TopHeader + NavigationBar +
 *   liséré dégradé) → main (grille Sidebar 280px | contenu) → AppFooter.
 */

// Sites partenaires GUCE — défauts ; personnalisez selon votre environnement.
const FOOTER_COLUMNS = [
  {
    title: 'NOS SITES',
    links: [
      { label: 'GUCE Côte d’Ivoire', url: 'https://www.gucecotedivoire.ci', external: true },
      { label: 'Portail GUCE', url: 'https://portal.guce.gouv.ci', external: true },
      { label: 'PWIC', url: 'https://pwic.gouv.ci', external: true },
    ],
  },
  {
    title: 'SERVICES',
    links: [
      { label: 'Support', url: 'https://support.guce.gouv.ci', external: true },
      { label: 'Suivi des dossiers', url: 'https://tracker.guce.gouv.ci', external: true },
    ],
  },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const t = useT();

  return (
    <Box data-testid="app-layout" sx={{ minHeight: '100vh', bgcolor: 'background.default', display: 'flex', flexDirection: 'column' }}>
      {/* Lien d'évitement (accessibilité). */}
      <Box
        component="a"
        href="#main-content"
        data-testid="skip-to-content"
        sx={{
          position: 'absolute',
          left: -9999,
          top: 0,
          '&:focus': {
            left: 16,
            top: 16,
            zIndex: 2000,
            bgcolor: 'background.paper',
            px: 2,
            py: 1,
            borderRadius: 1,
            boxShadow: 3,
          },
        }}
      >
        {t('layout.skipToContent', 'Aller au contenu principal')}
      </Box>

      <DevAuthBanner />

      <Box component="header" sx={{ position: 'sticky', top: 0, zIndex: 1100, bgcolor: 'background.paper' }}>
        <TopHeader />
        <AppHeader />
        <Box
          sx={{
            height: 2,
            background: (th) =>
              th.palette.mode === 'dark'
                ? 'linear-gradient(90deg, transparent, #2a4a3a, transparent)'
                : 'linear-gradient(90deg, #ffffff, #ffd6b3, #ffffff)',
          }}
        />
      </Box>

      <Box
        component="main"
        id="main-content"
        data-testid="app-main"
        tabIndex={-1}
        sx={{ flex: 1, px: { xs: 2, md: 2.5 }, py: { xs: 2, md: 2.75 }, width: '100%', minWidth: 0, outline: 'none' }}
      >
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '280px 1fr' }, gap: 3, alignItems: 'start' }}>
          <Sidebar />
          <Box sx={{ minWidth: 0 }}>{children}</Box>
        </Box>
      </Box>

      <AppFooter
        orgName="guce-ef"
        columns={FOOTER_COLUMNS}
        legalLinks={[
          { label: t('footer.cgu', 'CGU'), url: '#' },
          { label: t('footer.privacy', 'Confidentialité'), url: '#' },
        ]}
      />
    </Box>
  );
}
