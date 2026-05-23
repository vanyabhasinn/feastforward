import { Upload, MapPin, Truck, Heart } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const steps = [
  {
    icon: Upload,
    title: "Post Your Donation",
    description: "Restaurants and individuals share available food with details and location",
  },
  {
    icon: MapPin,
    title: "Find Nearby Needs",
    description: "NGOs and recipients discover available food donations on the map",
  },
  {
    icon: Truck,
    title: "Volunteer Pickup",
    description: "Riders accept requests and deliver food to those who need it most",
  },
  {
    icon: Heart,
    title: "Make an Impact",
    description: "Every meal shared reduces waste and feeds our community",
  },
];

export function HowItWorks() {
  return (
    <section className="py-12 md:py-20">
      <div className="px-4">
        <h2 className="text-2xl md:text-4xl font-serif font-bold text-center mb-8">
          How It Works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8 max-w-7xl mx-auto">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div 
                key={index}
                className="relative"
                data-testid={`step-${index + 1}`}
              >
                <Badge 
                  className="absolute -top-1.5 -left-1.5 h-6 w-6 text-xs rounded-full flex items-center justify-center"
                  variant="default"
                >
                  {index + 1}
                </Badge>
                <div className="bg-card border-2 border-foreground/15 rounded-xl p-4 h-full hover-elevate transition-transform hover:scale-105">
                  <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 mb-3">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="text-base md:text-xl font-semibold mb-2">{step.title}</h3>
                  <p className="text-sm md:text-base text-muted-foreground">{step.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
