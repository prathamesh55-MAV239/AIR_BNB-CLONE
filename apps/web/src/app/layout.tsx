import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";
import { AuthModal } from "@/components/AuthModal";

export const metadata: Metadata = {
  title: "Airbnb | Holiday rentals, cabins, beach houses & more",
  description:
    "Discover unique villas, heritage havelis, mountain cabins, and serene backwater retreats across India and beyond.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased bg-white text-[#222222]">
        <AppProvider>
          {children}
          <AuthModal />
        </AppProvider>
      </body>
    </html>
  );
}
