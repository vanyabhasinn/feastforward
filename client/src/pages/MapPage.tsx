import { useState } from "react";
import { MapPin, Package, Building2, Truck, Navigation, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MobileNav } from "@/components/MobileNav";

const MOCK_MARKERS = [
  { id: "d1", type: "donation" as const, title: "Spice Garden Restaurant", detail: "20 kg Vegetable Curry", distance: "0.8 km", status: "Available" },
  { id: "d2", type: "donation" as const, title: "Downtown Bakery", detail: "15 Bread & Pastries", distance: "1.2 km", status: "Available" },
  { id: "n1", type: "ngo" as const, title: "City Food Bank", detail: "Open 9am – 6pm", distance: "1.5 km", status: "Active" },
  { id: "n2", type: "ngo" as const, title: "Community Shelter NGO", detail: "Accepts all food types", distance: "2.3 km", status: "Active" },
  { id: "p1", type: "pickup" as const, title: "Sector 5 Pickup Point", detail: "Volunteer staging area", distance: "0.5 km", status: "Open" },
  { id: "p2", type: "pickup" as const, title: "Central Mall Drop-off", detail: "Food court level 1", distance: "1.9 km", status: "Open" },
];

const TYPE_CONFIG = {
  donation: { color: "bg-green-500", border: "border-green-300 dark:border-green-700", bg: "bg-green-50 dark:bg-green-950/30", text: "text-green-700 dark:text-green-400", icon: Package, label: "Donation" },
  ngo: { color: "bg-blue-500", border: "border-blue-300 dark:border-blue-700", bg: "bg-blue-50 dark:bg-blue-950/30", text: "text-blue-700 dark:text-blue-400", icon: Building2, label: "NGO" },
  pickup: { color: "bg-orange-500", border: "border-orange-300 dark:border-orange-700", bg: "bg-orange-50 dark:bg-orange-950/30", text: "text-orange-700 dark:text-orange-400", icon: Truck, label: "Pickup Point" },
};

type MarkerType = "all" | "donation" | "ngo" | "pickup";

export default function MapPage() {
  const [filter, setFilter] = useState<MarkerType>("all");
  const [refreshing, setRefreshing] = useState(false);

  const filtered = MOCK_MARKERS.filter(m => filter === "all" || m.type === filter);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-border px-4 py-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-bold text-lg leading-tight">Nearby Map</h1>
            <p className="text-xs text-muted-foreground">Donations, NGOs & Pickup Points</p>
          </div>
          <Button variant="ghost" size="sm" onClick={handleRefresh} className="h-8">
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </header>

      <main className="px-4 py-4 space-y-4">
        {/* Map Placeholder */}
        <Card className="overflow-hidden">
          <div className="relative bg-muted/40 flex items-center justify-center" style={{ height: "220px" }}>
            {/* Simulated map grid */}
            <div className="absolute inset-0 opacity-10"
              style={{
                backgroundImage: "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
                backgroundSize: "40px 40px",
              }}
            />
            <div className="text-center z-10 px-4">
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                <MapPin className="h-7 w-7 text-primary" />
              </div>
              <p className="text-sm font-medium">Interactive Map</p>
              <p className="text-xs text-muted-foreground mt-1">Google Maps API integration ready</p>
              <div className="flex gap-2 mt-3 justify-center flex-wrap">
                <Badge className="bg-green-500 text-white text-xs">Donations</Badge>
                <Badge className="bg-blue-500 text-white text-xs">NGOs</Badge>
                <Badge className="bg-orange-500 text-white text-xs">Pickup Points</Badge>
              </div>
            </div>
          </div>
        </Card>

        {/* Filter Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {(["all", "donation", "ngo", "pickup"] as MarkerType[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-xs px-3 py-1.5 rounded-full whitespace-nowrap font-medium border transition-colors shrink-0 ${
                filter === f
                  ? "bg-foreground text-background border-foreground"
                  : "bg-background text-muted-foreground border-border"
              }`}
            >
              {f === "all" ? "All" : f === "donation" ? "🟢 Donations" : f === "ngo" ? "🔵 NGOs" : "🟠 Pickup Points"}
            </button>
          ))}
        </div>

        {/* Nearby Locations List */}
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground px-1 flex items-center gap-1">
            <Navigation className="h-3 w-3" />
            {filtered.length} location{filtered.length !== 1 ? "s" : ""} nearby
          </p>
          {filtered.map((marker) => {
            const cfg = TYPE_CONFIG[marker.type];
            const Icon = cfg.icon;
            return (
              <Card key={marker.id} className={`border ${cfg.border}`}>
                <CardContent className="p-3">
                  <div className="flex items-center gap-3">
                    <div className={`h-10 w-10 rounded-full ${cfg.bg} flex items-center justify-center shrink-0`}>
                      <Icon className={`h-5 w-5 ${cfg.text}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold truncate">{marker.title}</p>
                        <Badge className={`${cfg.color} text-white text-xs`}>{cfg.label}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{marker.detail}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold text-primary">{marker.distance}</p>
                      <p className="text-xs text-muted-foreground">{marker.status}</p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full mt-2 text-xs h-7"
                    onClick={() => alert(`Getting directions to ${marker.title}`)}
                  >
                    <Navigation className="h-3 w-3 mr-1" />
                    Get Directions
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </main>

      <MobileNav />
    </div>
  );
}
