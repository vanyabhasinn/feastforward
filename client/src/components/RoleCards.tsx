import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { User, Bike, Building } from "lucide-react";
import { Link } from "wouter";
import donorImg from "@assets/generated_images/Individual_donor_kitchen_packing_77771c54.png";
import riderImg from "@assets/generated_images/Food_delivery_rider_2d1b4060.png";
import ngoImg from "@assets/generated_images/NGO_food_organization_8027c62d.png";

const roles = [
  {
    icon: Building,
    title: "NGO/Receiver",
    description: "Request food donations for your community programs",
    image: ngoImg,
    role: "ngo",
  },
  {
    icon: User,
    title: "Donor",
    description: "Share extra food from events or home-cooked meals",
    image: donorImg,
    role: "donor",
  },
  {
    icon: Bike,
    title: "Volunteer",
    description: "Help transport food from donors to those in need",
    image: riderImg,
    role: "volunteer",
  },
];

export function RoleCards() {
  return (
    <section className="py-12 md:py-20 bg-muted/30">
      <div className="px-4">
        <h2 className="text-2xl md:text-4xl font-serif font-bold text-center mb-3">
          Join Our Community
        </h2>
        <p className="text-center text-sm md:text-base text-muted-foreground mb-8 max-w-2xl mx-auto">
          Whether you have food to share or need support, there's a place for you in our mission
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 max-w-5xl mx-auto">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <Card 
                key={role.role}
                className="overflow-hidden hover-elevate transition-transform hover:scale-105 border-2 border-foreground/15"
                data-testid={`card-role-${role.role}`}
              >
                <div className="aspect-video overflow-hidden">
                  <img 
                    src={role.image} 
                    alt={role.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <CardContent className="p-4">
                  <div className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-primary/10 mb-2">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                  <h3 className="text-base font-semibold mb-1.5">{role.title}</h3>
                  <p className="text-xs text-muted-foreground mb-3">
                    {role.description}
                  </p>
                  <Link href={`/register?role=${role.role}`}>
                    <Button 
                      variant="outline" 
                      className="w-full text-xs h-9 transition-transform hover:scale-105"
                      data-testid={`button-register-${role.role}`}
                    >
                      Register
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
