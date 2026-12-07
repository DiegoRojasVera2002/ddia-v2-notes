import '../style.css';
import { THEME_BOOT } from '../theme.jsx';
import { Shell } from '../App.jsx';

export const metadata = {
  title: 'ddia-v2-notes · Designing Data-Intensive Applications',
  description: 'Illustrated summaries, quizzes and system design for every chapter of DDIA (2nd edition).',
  icons: { icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">✏️</text></svg>' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
        <link rel="preload" href="/fonts/excalifont.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
