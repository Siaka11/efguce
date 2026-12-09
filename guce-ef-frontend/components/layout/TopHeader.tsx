'use client';

import Link from 'next/link';
import { Box, Typography } from '@mui/material';
import { BrandTopBar } from '@guce/ui/layout';
import { useT } from '@/lib/i18n/use-t';

/**
 * Barre de marque supérieure du portail GUCE (design Trade TVF) :
 * logo GUCE à gauche, ticker helpdesk au centre, armoiries CI à droite.
 * Chaque logo a une variante claire et une variante sombre (texte blanc) :
 * `/logo-guceci{,-dark}.png` et `/logo-ci{,-dark}.png`, livrées dans `public/`
 * par le générateur et permutées selon le mode du thème (clair/sombre) —
 * remplacez-les par vos propres logos au besoin.
 */
export function TopHeader() {
  const t = useT();

  return (
    <BrandTopBar
      logoLeft={
        <Box component={Link} href="/dashboard" data-testid="brand-home" sx={{ display: 'inline-flex', alignItems: 'center' }}>
          {/* Logo GUCE — variante claire (texte sombre) en mode clair, variante
              à texte blanc en mode sombre. Mêmes dimensions ⇒ pas de saut de mise
              en page lors du basculement. */}
          <Box
            component="img"
            src="/logo-guceci.png"
            alt="guce-ef"
            sx={{ height: { xs: 52, md: 70 }, width: 'auto', display: (th) => (th.palette.mode === 'dark' ? 'none' : 'block') }}
          />
          <Box
            component="img"
            src="/logo-guceci-dark.png"
            alt="guce-ef"
            sx={{ height: { xs: 52, md: 70 }, width: 'auto', display: (th) => (th.palette.mode === 'dark' ? 'block' : 'none') }}
          />
        </Box>
      }
      center={
        <Box
          sx={{
            display: { xs: 'none', md: 'flex' },
            alignItems: 'center',
            gap: 1,
            bgcolor: (th) => (th.palette.mode === 'dark' ? '#1a2a3e' : '#fffbf7'),
            border: '1px solid',
            borderColor: (th) => (th.palette.mode === 'dark' ? '#2a3f55' : '#fde68a'),
            borderRadius: 2,
            px: 3,
            py: 1.25,
          }}
        >
          <Typography sx={{ fontSize: '0.95rem', fontWeight: 600 }}>
            {t('layout.helpdesk', 'Besoin d’aide ? Contactez le HelpDesk GUCE')}{' '}
            <Box component="strong" sx={{ color: '#ea580c', whiteSpace: 'nowrap' }}>
              {t('layout.helpdeskPhone', '+225 27 20 25 25 25')}
            </Box>
          </Typography>
        </Box>
      }
      logoRight={
        <Box sx={{ display: 'inline-flex', alignItems: 'center' }}>
          {/* Armoiries CI — variante texte sombre (clair) / texte blanc (sombre). */}
          <Box
            component="img"
            src="/logo-ci.png"
            alt="Côte d'Ivoire"
            sx={{ height: { xs: 52, md: 70 }, width: 'auto', display: (th) => (th.palette.mode === 'dark' ? 'none' : 'block') }}
          />
          <Box
            component="img"
            src="/logo-ci-dark.png"
            alt="Côte d'Ivoire"
            sx={{ height: { xs: 52, md: 70 }, width: 'auto', display: (th) => (th.palette.mode === 'dark' ? 'block' : 'none') }}
          />
        </Box>
      }
    />
  );
}
