import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Link } from "wouter";
import { ArrowRight, Utensils, MapPin, Heart } from "lucide-react";
import heroImage from "@assets/generated_images/Community_food_donation_hero_7b3da517.png";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="absolute top-0 left-0 right-0 z-50 px-4 py-3">
        <div className="flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-white font-bold text-lg">S</span>
              </div>
              <span className="text-white font-serif font-bold text-lg">ShareMeal</span>
            </div>
          </Link>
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

      <main className="flex-1 relative">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70" />
        
        <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 text-center pt-16">
          <div className="backdrop-blur-md bg-black/20 rounded-xl p-6 max-w-sm mx-auto">
            <h1 className="font-serif text-3xl font-bold text-white mb-4 leading-tight">
              Share Food,<br />Share Hope
            </h1>
            <p className="text-base text-white/90 mb-6">
              Connect donors, riders, and communities to reduce food waste and feed those in need
            </p>
            
            <div className="flex flex-col gap-3 mb-8">
              <Link href="/register">
                <Button 
                  className="w-full transition-transform hover:scale-105"
                  data-testid="button-get-started"
                >
                  Get Started
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/learn-more">
                <Button 
                  variant="outline" 
                  className="w-full backdrop-blur-sm bg-white/10 border-white/30 text-white hover:bg-white/20 transition-transform hover:scale-105"
                  data-testid="button-how-it-works"
                >
                  How It Works
                </Button>
              </Link>
            </div>

            <div className="space-y-4">
              <div className="backdrop-blur-sm bg-white/10 rounded-lg p-4 border border-white/20 transition-transform hover:scale-105 cursor-pointer">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/20 mb-2">
                  <Utensils className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-base font-semibold text-white mb-1">Donate Food</h3>
                <p className="text-xs text-white/80">Post surplus food from restaurants or homes</p>
              </div>
              
              <div className="backdrop-blur-sm bg-white/10 rounded-lg p-4 border border-white/20 transition-transform hover:scale-105 cursor-pointer">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/20 mb-2">
                  <MapPin className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-base font-semibold text-white mb-1">Find Nearby</h3>
                <p className="text-xs text-white/80">Locate donations and recipients on the map</p>
              </div>
              
              <div className="backdrop-blur-sm bg-white/10 rounded-lg p-4 border border-white/20 transition-transform hover:scale-105 cursor-pointer">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/20 mb-2">
                  <Heart className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-base font-semibold text-white mb-1">Make Impact</h3>
                <p className="text-xs text-white/80">Help reduce waste and feed communities</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 bg-card/50 backdrop-blur-sm border-t border-border py-4">
        <div className="px-4">
          <div className="flex flex-col items-center gap-3 text-xs text-muted-foreground">
            <div className="flex gap-4">
              <Link href="/about">About</Link>
              <Link href="/contact">Contact</Link>
              <Link href="/faq">FAQ</Link>
            </div>
            <p>© 2025 ShareMeal</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
