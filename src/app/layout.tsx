import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import Provider from './_provider';

export const metadata: Metadata = {
  title: {
    default: 'Amarjeet Education Society · Campus ERP',
    template: '%s · Amarjeet Education Society',
  },
  description:
    'Campus management platform for Amarjeet Education Society and its five institutions.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
        />
      </head>
      <body className="font-sans antialiased h-full bg-neutral-50 dark:bg-neutral-950">
        <Provider>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: 'var(--color-bg-secondary)',
                color: 'var(--color-text-primary)',
                border: '1px solid var(--color-border-light)',
                borderRadius: 'var(--radius-lg)',
                padding: '1rem',
                boxShadow: 'var(--shadow-lg)',
              },
              success: {
                iconTheme: {
                  primary: 'var(--color-success-600)',
                  secondary: 'white',
                },
              },
              error: {
                iconTheme: {
                  primary: 'var(--color-error-600)',
                  secondary: 'white',
                },
              },
            }}
          />
        </Provider>
      </body>
    </html>
  );
}
