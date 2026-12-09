'use client';

import {
  Avatar, Box, Button, Chip, Divider, ListItemIcon, ListItemText,
  Menu, MenuItem, Skeleton, Typography,
} from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';
import LockIcon from '@mui/icons-material/Lock';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useT } from '@/lib/i18n/use-t';
import { useLogout, useMe } from '@/hooks/useAuth';
// Bascule clair / sombre du thème GUCE CI — RFC GUCE-009 lot B5.
import { ThemeToggleButton } from '@guce/ui/theme';
import { LocaleSwitcher } from './LocaleSwitcher';
// Menus inter-applications du portail GUCE — RFC GUCE-009.
// Le composant consomme `GET /api/v1/layout/menus` (servi par la lib
// `guce-header-layout` côté backend), filtré par rôle JWT de l'utilisateur.
import { HeaderAppMenus } from '@guce/ui/header';

/**
 * NavigationBar du portail GUCE (design Trade TVF) : menus inter-applications
 * en boutons « pill » verts à gauche, contrôles (compte, thème, langue) à droite.
 * Le positionnement sticky est porté par le <header> parent (AppLayout).
 */

// Style « pill » vert appliqué aux boutons de menus (HeaderAppMenus).
const navPillSx = {
  display: { xs: 'none', md: 'flex' },
  alignItems: 'center',
  gap: 1,
  flexWrap: 'wrap',
  flex: 1,
  '& .MuiButton-root': {
    bgcolor: (th: any) => (th.palette.mode === 'dark' ? '#065f46' : '#d9f3e6'),
    color: (th: any) => (th.palette.mode === 'dark' ? '#ffffff' : '#0f172a'),
    fontWeight: 600,
    fontSize: '0.8125rem',
    borderRadius: 20,
    px: 1.5,
    py: 0.75,
    boxShadow: '0 2px 4px rgba(0,0,0,.06)',
    textTransform: 'none',
    '&:hover': {
      bgcolor: (th: any) => (th.palette.mode === 'dark' ? '#00853e' : '#059669'),
      color: '#ffffff',
    },
  },
} as const;

export function AppHeader() {
  const t = useT();
  const { data: user, isPending } = useMe();
  const logout = useLogout();
  const router = useRouter();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  const userName = [user?.firstName, user?.lastName].filter(Boolean).join(' ')
    || user?.email
    || user?.username
    || '';
  const initials = userName
    .split(/[\s\-_]+/)
    .filter(Boolean)
    .map((p) => p.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase();
  // Rôles JWT affichés sous le nom dans l'en-tête du menu utilisateur.
  const roleLabel = (user?.roles ?? []).join(', ');

  const menuOpen = Boolean(anchor);

  return (
    <Box
      component="nav"
      aria-label={t('layout.mainNavigation', 'Navigation principale')}
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        px: { xs: 2, md: 3 },
        py: 1.5,
        gap: 2,
        bgcolor: (th) => (th.palette.mode === 'dark' ? '#111b2c' : '#f1f5f9'),
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Box sx={navPillSx}>
        <HeaderAppMenus position="left" />
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        {isPending ? (
          <Skeleton variant="rounded" width={120} height={36} sx={{ borderRadius: 20 }} />
        ) : (
          <Button
            onClick={(e) => setAnchor(e.currentTarget)}
            data-testid="header-user-menu"
            aria-label={t('layout.userMenu', 'Ouvrir le menu utilisateur')}
            aria-haspopup="menu"
            aria-controls={menuOpen ? 'app-user-menu' : undefined}
            aria-expanded={menuOpen || undefined}
            sx={{
              px: 1.5,
              py: 0.75,
              borderRadius: 20,
              textTransform: 'none',
              fontSize: '0.75rem',
              fontWeight: 600,
              gap: 1,
              bgcolor: (th) => (th.palette.mode === 'dark' ? '#0f3a2a' : '#d9f3e6'),
              color: (th) => (th.palette.mode === 'dark' ? '#34d399' : '#065f46'),
              '&:hover': {
                bgcolor: (th) => (th.palette.mode === 'dark' ? '#00853e' : '#059669'),
                color: '#ffffff',
              },
            }}
          >
            <Avatar sx={{ width: 24, height: 24, bgcolor: 'primary.main', fontSize: '0.6875rem' }}>
              {initials || '?'}
            </Avatar>
            <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
              {userName}
            </Box>
          </Button>
        )}
        <Menu
          id="app-user-menu"
          anchorEl={anchor}
          open={menuOpen}
          onClose={() => setAnchor(null)}
          slotProps={{ paper: { sx: { minWidth: 260, borderRadius: 3, mt: 1 } } }}
        >
          {/* Bloc identité — non cliquable (nom + e-mail + rôles). */}
          <Box sx={{ px: 2.5, py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Typography fontWeight={700} fontSize="0.875rem">{userName || '—'}</Typography>
            {user?.email ? (
              <Typography fontSize="0.75rem" color="text.secondary">{user.email}</Typography>
            ) : null}
            {roleLabel ? (
              <Chip
                label={roleLabel}
                size="small"
                sx={{ mt: 0.75, height: 20, fontSize: '0.6875rem', fontWeight: 600 }}
              />
            ) : null}
          </Box>

          {/* Voir profil — navigation seule, n'authentifie jamais. */}
          <MenuItem
            onClick={() => { setAnchor(null); router.push('/profile'); }}
            data-testid="header-profile"
            sx={{ fontSize: '0.8125rem', mt: 0.5 }}
          >
            <ListItemIcon><PersonIcon fontSize="small" /></ListItemIcon>
            <ListItemText>{t('auth.profile', 'Voir profil')}</ListItemText>
          </MenuItem>

          {/* Changer mot de passe — navigation seule vers la page profil. */}
          <MenuItem
            onClick={() => { setAnchor(null); router.push('/profile?tab=password'); }}
            data-testid="header-change-password"
            sx={{ fontSize: '0.8125rem' }}
          >
            <ListItemIcon><LockIcon fontSize="small" /></ListItemIcon>
            <ListItemText>{t('auth.changePassword', 'Changer mot de passe')}</ListItemText>
          </MenuItem>

          <Divider />

          <MenuItem
            onClick={() => {
              setAnchor(null);
              logout.mutate();
            }}
            disabled={logout.isPending}
            data-testid="header-logout"
            sx={{ fontSize: '0.8125rem', color: 'error.main' }}
          >
            <ListItemIcon><LogoutIcon fontSize="small" color="error" /></ListItemIcon>
            <ListItemText>{t('auth.signOut', 'Se déconnecter')}</ListItemText>
          </MenuItem>
        </Menu>

        <ThemeToggleButton labels={{ toLight: t('layout.themeToLight', 'Passer en mode clair'), toDark: t('layout.themeToDark', 'Passer en mode sombre') }} />
        <LocaleSwitcher />
      </Box>
    </Box>
  );
}
