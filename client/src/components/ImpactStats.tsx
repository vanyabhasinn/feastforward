import { Users, Utensils, Bike, Building2 } from "lucide-react";

const stats = [
  { icon: Utensils, value: "50,000+", label: "Meals Donated" },
  { icon: Building2, value: "200+", label: "Active Restaurants" },
  { icon: Bike, value: "500+", label: "Volunteer Riders" },
  { icon: Users, value: "50+", label: "Partner NGOs" },
];

export function ImpactStats() {
  return (
    <section className="py-12 md:py-20 bg-accent">
      <div className="px-4">
        <h2 className="text-2xl md:text-4xl font-serif font-bold text-center mb-8">
          Our Impact
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 max-w-7xl mx-auto">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div 
                key={index}
                className="text-center"
                data-testid={`stat-${stat.label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <div className="inline-flex items-center justify-center w-12 h-12 md:w-16 md:h-16 rounded-full bg-primary/10 mb-3">
                  <Icon className="w-6 h-6 md:w-8 md:h-8 text-primary" />
                </div>
                <div className="text-2xl md:text-4xl font-bold text-foreground mb-1">
                  {stat.value}
                </div>
                <div className="text-xs md:text-base text-muted-foreground">
                  {stat.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
