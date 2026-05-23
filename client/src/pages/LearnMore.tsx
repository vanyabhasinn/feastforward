import { HeroSection } from "@/components/HeroSection";
import { ImpactStats } from "@/components/ImpactStats";
import { HowItWorks } from "@/components/HowItWorks";
import { RoleCards } from "@/components/RoleCards";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Link } from "wouter";
import { BackButton } from "@/components/BackButton";

export default function LearnMore() {
  return (
    <div className="min-h-screen overflow-x-hidden">
      <header className="absolute top-0 left-0 right-0 z-50 px-3 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <BackButton fallbackPath="/" className="text-white hover:bg-white/10 -ml-2" />
            <Link href="/">
              <div className="flex items-center gap-2 cursor-pointer">
                <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center">
                  <span className="text-white font-bold text-lg">S</span>
                </div>
                <span className="text-white font-serif font-bold text-lg">ShareMeal</span>
              </div>
            </Link>
          </div>
          <div className="flex items-center gap-1">
            <ThemeToggle className="text-white hover:bg-white/10" />
            <Link href="/login">
              <Button variant="ghost" size="sm" className="text-white hover:bg-white/10 text-sm" data-testid="button-nav-login">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <HeroSection />
      <ImpactStats />
      <HowItWorks />
      <RoleCards />

      <section className="py-12 md:py-20 bg-primary text-primary-foreground">
        <div className="px-4 text-center">
          <h2 className="text-2xl md:text-4xl font-serif font-bold mb-3">
            Ready to Make a Difference?
          </h2>
          <p className="text-base md:text-lg mb-6 opacity-90">
            Join thousands of people already making an impact in their communities
          </p>
          <Link href="/register">
            <Button 
              variant="secondary"
              className="w-full max-w-xs transition-transform hover:scale-105"
              data-testid="button-cta-join"
            >
              Join ShareMeal Today
            </Button>
          </Link>
          <p className="mt-3 text-xs md:text-sm opacity-75">
            Join 5,000+ donors making a difference
          </p>
        </div>
      </section>

      <footer className="bg-card border-t border-border py-8 md:py-12">
        <div className="px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="h-7 w-7 rounded-lg bg-primary flex items-center justify-center">
                  <span className="text-white font-bold text-sm">S</span>
                </div>
                <span className="font-serif font-bold text-base">ShareMeal</span>
              </div>
              <p className="text-xs md:text-sm text-muted-foreground">
                Connecting communities to reduce food waste and feed those in need.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-3 text-sm">Quick Links</h3>
              <ul className="space-y-2 text-xs md:text-sm text-muted-foreground">
                <li><Link href="/about">About Us</Link></li>
                <li><Link href="/learn-more">How It Works</Link></li>
                <li><Link href="/contact">Contact</Link></li>
                <li><Link href="/faq">FAQ</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-3 text-sm">Contact</h3>
              <p className="text-xs md:text-sm text-muted-foreground">
                Email: hello@sharemeal.org<br />
                Phone: (555) 123-4567
              </p>
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-border text-center text-xs md:text-sm text-muted-foreground">
            © 2025 ShareMeal. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
