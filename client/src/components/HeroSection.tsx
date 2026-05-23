import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import heroImage from "@assets/generated_images/Community_food_donation_hero_7b3da517.png";

export function HeroSection() {
  return (
    <section className="relative h-[70vh] min-h-[400px] w-full overflow-hidden">
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${heroImage})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70" />
      
      <div className="relative z-10 flex h-full items-center justify-center px-4 pt-16">
        <div className="text-center max-w-lg">
          <div className="backdrop-blur-md bg-black/20 rounded-xl p-6 md:p-8">
            <h1 className="font-serif text-3xl md:text-5xl font-bold text-white mb-3 md:mb-4">
              Share Food, Share Hope
            </h1>
            <p className="text-sm md:text-lg text-white/90 mb-6 md:mb-8">
              Connect restaurants, donors, riders, and NGOs to donate leftover food to people in need.
            </p>
            <div className="flex flex-col gap-3">
              <Link href="/register">
                <Button 
                  className="w-full transition-transform hover:scale-105"
                  data-testid="button-register"
                >
                  Get Started
                </Button>
              </Link>
              <Link href="/login">
                <Button 
                  variant="outline" 
                  className="w-full backdrop-blur-sm bg-white/10 border-white/30 text-white hover:bg-white/20 transition-transform hover:scale-105"
                  data-testid="button-login"
                >
                  Sign In
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
