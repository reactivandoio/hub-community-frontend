import { Inter, Sora } from 'next/font/google';
import type React from 'react';
import { Toaster as SonnerToaster } from 'sonner';

import { PageTransitionProvider } from '@/components/animations';
import { ApolloProviderWrapper } from '@/components/apollo-provider';
import { CookieConsentBanner } from '@/components/cookie-consent-banner';
import { RouteErrorBoundary } from '@/components/error-boundary';
import { FirebaseProvider } from '@/components/firebase-provider';
import { Footer } from '@/components/footer';
import { CompleteProfileModal } from '@/components/complete-profile-modal';
import { LogoutModalWrapper } from '@/components/logout-modal-wrapper';
import { Navigation } from '@/components/navigation';
import { PublicOnly } from '@/components/public-only';
import { SiteHeader } from '@/components/site-header';
import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/ui/toaster';
import { AgendaProvider } from '@/contexts/agenda-context';
import { AuthProvider } from '@/contexts/auth-context';
import { FilterProvider } from '@/contexts/filter-context';
import { LoginPromptProvider } from '@/contexts/login-prompt-context';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const sora = Sora({ subsets: ['latin'], weight: ['600', '700'], variable: '--font-display', display: 'swap' });

export { metadata, viewport } from '@/app/site-metadata';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning className={`${inter.variable} ${sora.variable}`}>
      <body className="font-sans">
        <FirebaseProvider>
          <ApolloProviderWrapper>
            <AuthProvider>
              <LoginPromptProvider>
                <LogoutModalWrapper />
                <CompleteProfileModal />
                <AgendaProvider>
                  <FilterProvider>
                    <ThemeProvider
                      attribute="class"
                      defaultTheme="dark"
                      enableSystem
                      disableTransitionOnChange
                    >
                      <PublicOnly>
                        <SiteHeader />
                        <Navigation />
                      </PublicOnly>
                      <RouteErrorBoundary>
                        <PageTransitionProvider>
                          {children}
                        </PageTransitionProvider>
                      </RouteErrorBoundary>
                      <Toaster />
                      <SonnerToaster richColors position="top-right" />
                      <PublicOnly>
                        <Footer />
                      </PublicOnly>
                      <CookieConsentBanner />
                    </ThemeProvider>
                  </FilterProvider>
                </AgendaProvider>
              </LoginPromptProvider>
            </AuthProvider>
          </ApolloProviderWrapper>
        </FirebaseProvider>
      </body>
    </html>
  );
}
