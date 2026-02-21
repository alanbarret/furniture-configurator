import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Furniture Configurator | Design Your Custom Furniture',
  description: 'Design and customize your perfect furniture with our 3D configurator. Shelves, cabinets, tables and more.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
