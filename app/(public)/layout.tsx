import { PublicNav } from "@/components/nav/public-nav";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <PublicNav />
      <main className="flex-1">{children}</main>
      <footer className="border-t bg-muted/40 py-12">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-semibold mb-3 text-sm">Platform</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="/how-it-works" className="hover:text-foreground transition-colors">How It Works</a></li>
                <li><a href="/for-matchmakers" className="hover:text-foreground transition-colors">For Matchmakers</a></li>
                <li><a href="/communities" className="hover:text-foreground transition-colors">Communities</a></li>
                <li><a href="/pricing" className="hover:text-foreground transition-colors">Pricing</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-3 text-sm">Company</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="/about" className="hover:text-foreground transition-colors">About Us</a></li>
                <li><a href="/contact" className="hover:text-foreground transition-colors">Contact</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-3 text-sm">Legal</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</a></li>
                <li><a href="/terms" className="hover:text-foreground transition-colors">Terms of Service</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-3 text-sm">Account</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="/register" className="hover:text-foreground transition-colors">Register</a></li>
                <li><a href="/login" className="hover:text-foreground transition-colors">Sign In</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-10 pt-6 border-t text-sm text-muted-foreground flex flex-col sm:flex-row justify-between items-center gap-4">
            <p>© 2026 Rishta. All rights reserved.</p>
            <p className="text-xs">
              Consent-first platform built with privacy by design.
              DPDP Act 2023 compliance review required before public launch.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
