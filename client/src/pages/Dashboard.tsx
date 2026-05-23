import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DonationCard } from "@/components/DonationCard";
import { AddDonationForm } from "@/components/AddDonationForm";
import { MapView } from "@/components/MapView";
import { MobileNav } from "@/components/MobileNav";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowLeft, Plus, List, MapPin } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import restaurantImg from "@assets/generated_images/Restaurant_food_donation_prep_0dedc83f.png";
import ngoImg from "@assets/generated_images/NGO_food_organization_8027c62d.png";

export default function RestaurantDonorDashboard() {
  const { user } = useAuth(true);

  const mockDonations = [
    {
      id: "1",
      title: "Fresh Sandwiches & Salads",
      description: "Assorted sandwiches and fresh salads from lunch service",
      quantity: "20 servings",
      imageUrl: restaurantImg,
      location: "Downtown Kitchen, 123 Main St",
      expiryTime: "2 hours",
      status: "available" as const,
    },
    {
      id: "2",
      title: "Vegetable Curry & Rice",
      description: "Homemade curry with fresh vegetables and basmati rice",
      quantity: "15 servings",
      imageUrl: ngoImg,
      location: "Community Center, 456 Oak Ave",
      expiryTime: "4 hours",
      status: "available" as const,
    },
    {
      id: "3",
      title: "Pizza Slices",
      description: "Fresh pizza slices - vegetarian and pepperoni",
      quantity: "30 slices",
      imageUrl: restaurantImg,
      location: "Pizza Place, 789 Elm St",
      expiryTime: "1 hour",
      status: "picked" as const,
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <header className="sticky top-0 z-40 bg-card border-b border-border px-3 py-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="/">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                  <span className="text-white font-bold text-sm">S</span>
                </div>
                <div>
                  <h1 className="font-serif font-bold text-base leading-tight">ShareMeal</h1>
                  <p className="text-xs text-muted-foreground leading-tight">Restaurant</p>
                </div>
              </div>
            </Link>
          </div>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <Link href="/profile">
              <Button variant="outline" size="sm" className="text-xs h-8" data-testid="button-profile">
                Profile
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="px-3 py-4">
        <Tabs defaultValue="donations" className="space-y-4">
          <TabsList className="w-full grid grid-cols-3 h-auto p-1">
            <TabsTrigger value="add" className="text-xs py-2" data-testid="tab-add-donation">
              <Plus className="h-3 w-3 mr-1" />
              Add
            </TabsTrigger>
            <TabsTrigger value="donations" className="text-xs py-2" data-testid="tab-donations">
              <List className="h-3 w-3 mr-1" />
              Donations
            </TabsTrigger>
            <TabsTrigger value="map" className="text-xs py-2" data-testid="tab-map">
              <MapPin className="h-3 w-3 mr-1" />
              Map
            </TabsTrigger>
          </TabsList>

          <TabsContent value="add">
            <AddDonationForm />
          </TabsContent>

          <TabsContent value="donations">
            <div className="space-y-3">
              <h2 className="text-lg font-semibold px-1">My Donations</h2>
              <div className="space-y-3">
                {mockDonations.map((donation) => (
                  <DonationCard
                    key={donation.id}
                    {...donation}
                    actionLabel="View Details"
                    onAction={() => console.log(`Action on donation ${donation.id}`)}
                  />
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="map">
            <MapView
              markers={[
                { id: "1", lat: 40.7128, lng: -74.0060, type: "donation", title: "Fresh Food" },
                { id: "2", lat: 40.7580, lng: -73.9855, type: "ngo", title: "Community Center" },
                { id: "3", lat: 40.7489, lng: -73.9680, type: "rider", title: "Rider Nearby" },
              ]}
            />
          </TabsContent>
        </Tabs>
      </main>

      <MobileNav />
    </div>
  );
}
