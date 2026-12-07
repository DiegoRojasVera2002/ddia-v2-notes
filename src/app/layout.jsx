import '../style.css';
import { THEME_BOOT } from '../theme.jsx';

export const metadata = {
  title: 'ddia-v2-notes · Designing Data-Intensive Applications',
  description: 'Resumen ilustrado, quiz y system design de cada capítulo de DDIA (2ª edición).',
  icons: { icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">✏️</text></svg>' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
        <link rel="preload" href="/fonts/excalifont.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
