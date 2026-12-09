import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
// ThemeRegistry + guceTheme migrés dans `@guce/ui/theme` — RFC GUCE-009 lot B5.
import { ThemeRegistry } from '@guce/ui/theme';
import { QueryProvider } from '@/lib/QueryProvider';
import { NotificationProvider } from '@/lib/NotificationProvider';

// Police Inter — identité visuelle GUCE CI. Exposée via la CSS variable
// `--font-inter` que le thème `@guce/ui/theme` consomme (RFC GUCE-009 lot B5).
const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'guce-ef',
    template: `%s · guce-ef`,
  },
  description: "guce-ef - Application GUCE",
  applicationName: 'guce-ef',
  formatDetection: { telephone: false, email: false, address: false },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale} className={inter.variable}>
      <body>
        {/*
          Provider order matters:
          1. NextIntlClientProvider — exposes useTranslations() (server still uses getTranslations)
          2. ThemeRegistry — MUI emotion cache + ThemeProvider, wraps the tree once
          3. QueryProvider — TanStack Query; the auth hooks (useMe / useLogin / useLogout) live here
          4. NotificationProvider — notistack snackbars
          Session is stored in an httpOnly cookie on the backend, no SessionProvider needed.
        */}
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ThemeRegistry>
            <QueryProvider>
              <NotificationProvider>
                {children}
              </NotificationProvider>
            </QueryProvider>
          </ThemeRegistry>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
