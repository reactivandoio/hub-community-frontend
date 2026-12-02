import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Minhas inscrições | Hub Community',
  robots: { index: false, follow: false },
};

export default function MySignupsLayout({ children }: { children: ReactNode }) {
  return children;
}
