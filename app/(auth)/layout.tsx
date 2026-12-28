import Link from "next/link";
import { Heart } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b p-4">
        <div className="container max-w-sm mx-auto">
          <Link href="/" className="flex items-center gap-2 justify-center">
            <Heart className="h-5 w-5 text-brand-600 fill-brand-600" />
            <span className="font-display text-lg font-bold text-brand-700">
              {process.env.NEXT_PUBLIC_APP_NAME ?? "Rishta"}
            </span>
          </Link>
        </div>
      </header>
      <main className="flex-1 flex items-center justify-center p-4">
        {children}
      </main>
      <footer className="border-t p-4 text-center text-xs text-muted-foreground">
        <Link href="/privacy" className="hover:underline">Privacy Policy</Link>
        {" · "}
        <Link href="/terms" className="hover:underline">Terms of Service</Link>
      </footer>
    </div>
  );
}
