import { HeroSection } from "@/components/HeroSection";
import { ImpactStats } from "@/components/ImpactStats";
import { HowItWorks } from "@/components/HowItWorks";
import { RoleCards } from "@/components/RoleCards";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Link } from "wouter";

export default function Landing() {
  return (
    <div className="min-h-screen">
      <header className="absolute top-0 left-0 right-0 z-50 px-4 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-xl">S</span>
            </div>
            <span className="text-white font-serif font-bold text-xl">ShareMeal</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/login">
              <Button variant="ghost" className="text-white hover:bg-white/10" data-testid="button-nav-login">
                Sign In
              </Button>
            </Link>
            <Link href="/register">
              <Button data-testid="button-nav-register">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      <HeroSection />
      <ImpactStats />
      <HowItWorks />
      <RoleCards />

      <section className="py-16 md:py-20 bg-primary text-primary-foreground">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4">
            Ready to Make a Difference?
          </h2>
          <p className="text-lg mb-8 opacity-90">
            Join thousands of people already making an impact in their communities
          </p>
          <Link href="/register">
            <Button 
              size="lg" 
              variant="secondary"
              className="text-lg px-8"
              data-testid="button-cta-join"
            >
              Join ShareMeal Today
            </Button>
          </Link>
          <p className="mt-4 text-sm opacity-75">
            Join 5,000+ donors making a difference
          </p>
        </div>
      </section>

      <footer className="bg-card border-t border-border py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                  <span className="text-white font-bold">S</span>
                </div>
                <span className="font-serif font-bold text-lg">ShareMeal</span>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Connecting communities to reduce food waste and feed those in need.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/about">About Us</Link></li>
                <li><Link href="/how-it-works">How It Works</Link></li>
                <li><Link href="/contact">Contact</Link></li>
                <li><Link href="/faq">FAQ</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Contact</h3>
              <p className="text-sm text-muted-foreground">
                Email: hello@sharemeal.org<br />
                Phone: (555) 123-4567
              </p>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-border text-center text-sm text-muted-foreground">
            © 2025 ShareMeal. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
