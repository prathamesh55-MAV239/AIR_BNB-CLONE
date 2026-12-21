import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";
import { AuthModal } from "@/components/AuthModal";

export const metadata: Metadata = {
  title: "Airbnb | Holiday rentals, cabins, beach houses & more",
  description:
    "Discover unique villas, heritage havelis, mountain cabins, and serene backwater retreats across India and beyond.",
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('airbnb_theme');
    var theme = (saved === 'dark' || saved === 'light') ? saved : 'light';
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased">
        <AppProvider>
          {children}
          <AuthModal />
        </AppProvider>
      </body>
    </html>
  );
}
