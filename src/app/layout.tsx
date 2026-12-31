import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: 'Zahr AI — Your AI Workspace',
  description: 'Ruang kerja AI untuk berpikir, membuat, dan membangun sesuatu yang berarti.'
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}
