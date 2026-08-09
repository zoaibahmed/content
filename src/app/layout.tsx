import './globals.css';
import { Toaster } from 'sonner';

export const metadata = {
  title: 'AI Social Media Content Automation',
  description: 'AI-powered social media content automation platform foundation',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-zinc-50 text-zinc-900 min-h-screen antialiased">
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
