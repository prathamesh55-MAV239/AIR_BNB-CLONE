import Link from "next/link";
import { Globe } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[#DDDDDD] bg-[#F7F7F7] surface-textured text-[#222222]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 pb-10 border-b border-[#DDDDDD]">
          <div>
            <h4 className="text-sm font-semibold mb-4">Support</h4>
            <ul className="space-y-3 text-sm text-[#717171]">
              <li><Link href="/search" className="hover:underline">Help Centre</Link></li>
              <li><Link href="/search" className="hover:underline">AirCover</Link></li>
              <li><Link href="/search" className="hover:underline">Anti-discrimination</Link></li>
              <li><Link href="/trips" className="hover:underline">Cancellation options</Link></li>
              <li><Link href="/messages" className="hover:underline">Report neighbourhood concern</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold mb-4">Hosting</h4>
            <ul className="space-y-3 text-sm text-[#717171]">
              <li><Link href="/host/listings/new" className="hover:underline">Airbnb your home</Link></li>
              <li><Link href="/host/dashboard" className="hover:underline">Host dashboard</Link></li>
              <li><Link href="/host/dashboard" className="hover:underline">Hosting resources</Link></li>
              <li><Link href="/host/dashboard" className="hover:underline">Community forum</Link></li>
              <li><Link href="/host/dashboard" className="hover:underline">Hosting responsibly</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold mb-4">Airbnb</h4>
            <ul className="space-y-3 text-sm text-[#717171]">
              <li><Link href="/" className="hover:underline">Newsroom</Link></li>
              <li><Link href="/search" className="hover:underline">New features</Link></li>
              <li><Link href="/search" className="hover:underline">Careers</Link></li>
              <li><Link href="/search" className="hover:underline">Investors</Link></li>
              <li><Link href="/search" className="hover:underline">Airbnb.org emergency stays</Link></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 text-sm">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#717171]">
            <span>© {new Date().getFullYear()} Airbnb Clone · Portfolio Project</span>
            <span>·</span>
            <span>Privacy</span>
            <span>·</span>
            <span>Terms</span>
            <span>·</span>
            <span>Company details</span>
          </div>
          <div className="flex items-center gap-4 font-semibold text-[#222222]">
            <span className="flex items-center gap-1.5">
              <Globe className="h-4 w-4" /> English (IN)
            </span>
            <span>₹ INR</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
