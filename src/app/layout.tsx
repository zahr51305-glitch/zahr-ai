import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: 'Zahr AI',
  description: 'Your AI workspace, powered by Zahr.'
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}
