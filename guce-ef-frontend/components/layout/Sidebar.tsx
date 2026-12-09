'use client';

import { usePathname } from 'next/navigation';
import { GuardedLink } from '@guce/ui/common';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AddIcon from '@mui/icons-material/Add';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import { useT } from '@/lib/i18n/use-t';

/**
 * Sidebar du portail GUCE (design Trade TVF) : carte avec une section repliable
 * (accordéon) par entité, chacune exposant les liens « Liste » et « Créer ».
 * Occupe la colonne 280px de la grille en md+, s'empile en mobile.
 *
 * Itère sur toutes les entités du modèle — régénérée par `guce app` /
 * `guce generate` ET par `guce entity` (3-way merge), pour que toute entité
 * ajoutée apparaisse automatiquement dans la navigation.
 */

const linkSx = {
  borderRadius: 1,
  mb: 0.25,
  py: 0.5,
  pl: 1.5,
  borderLeft: '3px solid transparent',
  '&.Mui-selected': {
    bgcolor: (th: any) => (th.palette.mode === 'dark' ? '#0f3a2a' : '#d9f3e6'),
    borderLeftColor: '#ea580c',
    '&:hover': { bgcolor: (th: any) => (th.palette.mode === 'dark' ? '#155e44' : '#c7ecd9') },
  },
} as const;

const sectionSummarySx = {
  minHeight: 40,
  borderRadius: 1,
  px: 1.5,
  bgcolor: (th: any) => (th.palette.mode === 'dark' ? '#0f3a2a' : '#d9f3e6'),
  '& .MuiAccordionSummary-content': { my: 1 },
} as const;

const sectionTitleSx = {
  fontWeight: 600,
  fontSize: '0.8125rem',
  color: (th: any) => (th.palette.mode === 'dark' ? '#34d399' : '#065f46'),
} as const;

export function Sidebar() {
  const t = useT();
  const pathname = usePathname();

  return (
    <Box
      component="aside"
      data-testid="app-sidebar"
      sx={{
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
        p: '12px 14px',
        alignSelf: 'start',
        position: { md: 'sticky' },
        top: { md: 168 },
      }}
    >
      <List dense component="nav" aria-label={t('layout.mainNavigation', 'Navigation principale')} sx={{ p: 0 }}>
        <ListItemButton
          component={GuardedLink}
          href="/dashboard"
          data-testid="nav-dashboard"
          selected={pathname === '/dashboard'}
          sx={linkSx}
        >
          <ListItemIcon sx={{ minWidth: 32 }}><DashboardIcon fontSize="small" /></ListItemIcon>
          <ListItemText
            primary={t('layout.dashboard', 'Tableau de bord')}
            primaryTypographyProps={{ fontSize: '0.8125rem', fontWeight: 600 }}
          />
        </ListItemButton>
      </List>

      {/* Exchange */}
      <Accordion
        defaultExpanded
        disableGutters
        elevation={0}
        sx={{ bgcolor: 'transparent', mt: 0.75, '&:before': { display: 'none' } }}
      >
        <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ fontSize: 18 }} />} sx={sectionSummarySx}>
          <Typography sx={sectionTitleSx}>
            {t('exchange.nav', 'Exchanges')}
          </Typography>
        </AccordionSummary>
        <AccordionDetails sx={{ p: 0, pt: 0.5 }}>
          <List dense sx={{ p: 0 }}>
            <ListItemButton
              component={GuardedLink}
              href="/exchanges"
              data-testid="nav-exchange-list"
              selected={pathname === '/exchanges'}
              sx={linkSx}
            >
              <ListItemIcon sx={{ minWidth: 30 }}><FormatListBulletedIcon fontSize="small" /></ListItemIcon>
              <ListItemText primary={t('common.actions.list', 'Liste')} primaryTypographyProps={{ fontSize: '0.8125rem' }} />
            </ListItemButton>
            <ListItemButton
              component={GuardedLink}
              href="/exchanges/new"
              data-testid="nav-exchange-new"
              selected={pathname === '/exchanges/new'}
              sx={linkSx}
            >
              <ListItemIcon sx={{ minWidth: 30 }}><AddIcon fontSize="small" /></ListItemIcon>
              <ListItemText primary={t('common.actions.create', 'Créer')} primaryTypographyProps={{ fontSize: '0.8125rem' }} />
            </ListItemButton>
          </List>
        </AccordionDetails>
      </Accordion>
    </Box>
  );
}
