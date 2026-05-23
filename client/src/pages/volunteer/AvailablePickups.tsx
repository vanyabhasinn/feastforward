import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, MapPin, Package, AlertTriangle, Navigation, Zap, Filter, SortDesc, Star } from "lucide-react";
import restaurantImg from "@assets/generated_images/Restaurant_food_donation_prep_0dedc83f.png";
import type { Donation } from "@shared/schema";

// Priority colors and labels
const PRIORITY_CONFIG: Record<string, { bgCard: string; badge: string; icon: string; urgencyMsg: string }> = {
  high: {
    bgCard: "border-2 border-red-400 dark:border-red-600",
    badge: "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-400",
    icon: "🔴",
    urgencyMsg: "Urgent Pickup Required",
  },
  medium: {
    bgCard: "border-2 border-amber-400 dark:border-amber-600",
    badge: "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400",
    icon: "🟡",
    urgencyMsg: "Pickup Recommended Soon",
  },
  low: {
    bgCard: "",
    badge: "bg-green-100 text-green-700 dark:bg-green-950/50 dark:text-green-400",
    icon: "🟢",
    urgencyMsg: "Scheduled Pickup",
  },
};

type SortMode = "recommendation" | "priority" | "distance";
type FilterMode = "all" | "high" | "medium" | "low";

// Mock pickups with priority data (fallback)
const MOCK_PICKUPS = [
  {
    id: "1",
    foodType: "Fresh Sandwiches & Salads",
    quantity: "20 servings",
    location: "123 Main St, Downtown",
    expiryTime: new Date(Date.now() + 2 * 60 * 60 * 1000),
    priorityLevel: "high",
    priorityScore: 85,
    recommendationScore: 90,
    recommendationLabel: "Recommended for Immediate Pickup",
    simpleFoodType: "cooked",
    quantityNumber: 60,
    distance: "1.2 km",
    donor: "Downtown Kitchen",
    imageUrl: restaurantImg,
  },
  {
    id: "2",
    foodType: "Vegetable Curry & Rice",
    quantity: "15 servings",
    location: "456 Oak Ave",
    expiryTime: new Date(Date.now() + 4 * 60 * 60 * 1000),
    priorityLevel: "medium",
    priorityScore: 55,
    recommendationScore: 50,
    recommendationLabel: "Standard Priority Donation",
    simpleFoodType: "cooked",
    quantityNumber: 25,
    distance: "2.5 km",
    donor: "Spice Garden Restaurant",
    imageUrl: restaurantImg,
  },
  {
    id: "3",
    foodType: "Pizza Slices",
    quantity: "30 slices",
    location: "789 Elm St",
    expiryTime: new Date(Date.now() + 1 * 60 * 60 * 1000),
    priorityLevel: "high",
    priorityScore: 92,
    recommendationScore: 80,
    recommendationLabel: "Recommended for Immediate Pickup",
    simpleFoodType: "cooked",
    quantityNumber: 30,
    distance: "0.8 km",
    donor: "Pizza Place",
    imageUrl: restaurantImg,
  },
  {
    id: "4",
    foodType: "Canned Goods Bundle",
    quantity: "10 cans",
    location: "321 Market Road",
    expiryTime: new Date(Date.now() + 48 * 60 * 60 * 1000),
    priorityLevel: "low",
    priorityScore: 20,
    recommendationScore: 15,
    recommendationLabel: "Suitable for Scheduled Pickup",
    simpleFoodType: "packaged",
    quantityNumber: 10,
    distance: "3.1 km",
    donor: "Community Store",
    imageUrl: restaurantImg,
  },
];

export default function AvailablePickups() {
  const [liveDonations, setLiveDonations] = useState<Donation[]>([]);
  const [sortMode, setSortMode] = useState<SortMode>("recommendation");
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [accepting, setAccepting] = useState<string | null>(null);
  const [accepted, setAccepted] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchDonations = async () => {
      try {
        const res = await fetch("/api/donations");
        if (res.ok) {
          const data: Donation[] = await res.json();
          setLiveDonations(data);
        }
      } catch (_) {}
    };
    fetchDonations();
  }, []);

  const handleAccept = async (id: string) => {
    setAccepting(id);
    try {
      const res = await fetch(`/api/donations/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "volunteer_accepted" }),
      });
      if (res.ok) {
        setAccepted((prev) => new Set(prev).add(id));
        setLiveDonations((prev) => prev.map((d) => d.id === id ? { ...d, status: "volunteer_accepted" } : d));
      }
    } catch (_) {}
    setAccepting(null);
  };

  // Use live data if available, else mock
  const rawPickups = liveDonations.length > 0
    ? liveDonations.filter((d) => d.status === "pending").map((d) => ({
        id: d.id,
        foodType: d.foodType,
        quantity: d.quantity,
        location: d.location,
        expiryTime: new Date(d.expiryTime),
        priorityLevel: d.priorityLevel ?? "low",
        priorityScore: d.priorityScore ?? 0,
        recommendationScore: d.recommendationScore ?? 0,
        recommendationLabel: d.recommendationLabel ?? "Suitable for Scheduled Pickup",
        simpleFoodType: d.simpleFoodType ?? "packaged",
        quantityNumber: d.quantityNumber ?? 0,
        distance: "N/A",
        donor: "Donor",
        imageUrl: restaurantImg,
      }))
    : MOCK_PICKUPS;

  // Filter
  const filtered = rawPickups.filter((p) => filterMode === "all" || p.priorityLevel === filterMode);

  // Sort
  const sorted = [...filtered].sort((a, b) => {
    if (sortMode === "recommendation") return (b.recommendationScore ?? 0) - (a.recommendationScore ?? 0);
    if (sortMode === "priority") return (b.priorityScore ?? 0) - (a.priorityScore ?? 0);
    return a.distance.localeCompare(b.distance);
  });

  const urgentCount = rawPickups.filter((p) => p.priorityLevel === "high").length;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Available Pickups</h1>
        <p className="text-muted-foreground">Food donations ready for pickup — sorted by AI recommendation</p>
      </div>

      {/* Urgent Alert Banner */}
      {urgentCount > 0 && (
        <div className="flex items-center gap-3 p-3 bg-red-50 dark:bg-red-950/30 border border-red-300 dark:border-red-700 rounded-lg">
          <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />
          <div>
            <p className="text-sm font-bold text-red-700 dark:text-red-400">
              {urgentCount} Urgent Pickup{urgentCount > 1 ? "s" : ""} Available!
            </p>
            <p className="text-xs text-red-600 dark:text-red-500">High-priority cooked food expiring soon — pick up first</p>
          </div>
        </div>
      )}

      {/* Controls: Sort + Filter */}
      <Card className="p-3">
        <div className="space-y-3">
          {/* Sort */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-muted-foreground flex items-center gap-1 shrink-0"><SortDesc className="h-3 w-3" />Sort:</span>
            {([
              { id: "recommendation", label: "AI Recommended" },
              { id: "priority", label: "Priority Score" },
              { id: "distance", label: "Distance" },
            ] as { id: SortMode; label: string }[]).map((s) => (
              <button
                key={s.id}
                onClick={() => setSortMode(s.id)}
                className={`text-xs px-3 py-1.5 rounded-full font-medium border transition-colors ${sortMode === s.id ? "bg-foreground text-background border-foreground" : "bg-background text-muted-foreground border-border hover:border-foreground"}`}
              >
                {s.label}
              </button>
            ))}
          </div>
          {/* Filter */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-muted-foreground flex items-center gap-1 shrink-0"><Filter className="h-3 w-3" />Filter:</span>
            {(["all", "high", "medium", "low"] as FilterMode[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilterMode(f)}
                className={`text-xs px-3 py-1.5 rounded-full font-medium border transition-colors ${
                  filterMode === f
                    ? f === "high" ? "bg-red-500 text-white border-red-500"
                      : f === "medium" ? "bg-amber-500 text-white border-amber-500"
                      : f === "low" ? "bg-green-500 text-white border-green-500"
                      : "bg-foreground text-background border-foreground"
                    : "bg-background text-muted-foreground border-border"
                }`}
              >
                {f === "all" ? "All" : `${f.charAt(0).toUpperCase() + f.slice(1)}`}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Donation Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {sorted.map((pickup) => {
          const config = PRIORITY_CONFIG[pickup.priorityLevel] ?? PRIORITY_CONFIG.low;
          const hoursLeft = (pickup.expiryTime.getTime() - Date.now()) / (1000 * 60 * 60);
          const isAccepted = accepted.has(pickup.id);

          return (
            <Card key={pickup.id} className={`overflow-hidden ${config.bgCard}`} data-testid={`card-pickup-${pickup.id}`}>
              {/* Priority header banner for high */}
              {pickup.priorityLevel === "high" && (
                <div className="bg-red-500 text-white px-3 py-1.5 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  <span className="text-xs font-bold">URGENT PICKUP REQUIRED</span>
                </div>
              )}

              {/* Recommended banner */}
              {pickup.recommendationLabel === "Recommended for Immediate Pickup" && pickup.priorityLevel !== "high" && (
                <div className="bg-rose-500 text-white px-3 py-1.5 flex items-center gap-2">
                  <Zap className="h-4 w-4" />
                  <span className="text-xs font-bold">AI RECOMMENDED</span>
                </div>
              )}

              <div className="aspect-video w-full overflow-hidden relative">
                <img src={pickup.imageUrl} alt={pickup.foodType} className="w-full h-full object-cover" />
                {/* Score overlay */}
                <div className="absolute top-2 right-2 bg-black/70 text-white rounded-lg px-2 py-1 text-center">
                  <p className="text-xs font-bold">AI Score</p>
                  <p className="text-lg font-black leading-none">{pickup.recommendationScore}</p>
                </div>
              </div>

              <CardHeader className="gap-1 space-y-0 pb-2">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  {/* Priority badge */}
                  <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${config.badge}`}>
                    {config.icon} {pickup.priorityLevel.toUpperCase()} PRIORITY
                  </span>
                  {/* Suggested Route label */}
                  {pickup.priorityLevel !== "low" && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400 font-medium flex items-center gap-1">
                      <Navigation className="h-3 w-3" />Suggested Route
                    </span>
                  )}
                </div>
                <CardTitle className="text-lg">{pickup.foodType}</CardTitle>
                <CardDescription>{pickup.donor}</CardDescription>
              </CardHeader>

              <CardContent className="space-y-3">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Package className="h-4 w-4" />
                    <span>{pickup.quantity}
                      {pickup.quantityNumber && pickup.quantityNumber > 0 ? ` (${pickup.quantityNumber} units)` : ""}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>{pickup.location} {pickup.distance !== "N/A" ? `(${pickup.distance})` : ""}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className={`h-4 w-4 ${hoursLeft < 3 ? "text-red-600" : "text-orange-600"}`} />
                    <Badge variant="outline" className={`${hoursLeft < 3 ? "border-red-600 text-red-600" : "border-orange-600 text-orange-600"}`}>
                      {hoursLeft > 0 ? `Expires in ${Math.round(hoursLeft)}h` : "Expired"}
                    </Badge>
                  </div>
                </div>

                {/* Recommendation label */}
                <div className="text-xs text-muted-foreground italic flex items-center gap-1">
                  <Star className="h-3 w-3" />
                  {pickup.recommendationLabel}
                </div>

                {/* Priority score bar */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground">Priority Score</span>
                    <span className="font-semibold">{pickup.priorityScore}/100</span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${pickup.priorityLevel === "high" ? "bg-red-500" : pickup.priorityLevel === "medium" ? "bg-amber-500" : "bg-green-500"}`}
                      style={{ width: `${pickup.priorityScore}%` }}
                    />
                  </div>
                </div>

                <Button
                  className={`w-full ${pickup.priorityLevel === "high" ? "bg-red-600 hover:bg-red-700 text-white" : ""}`}
                  disabled={isAccepted || accepting === pickup.id}
                  onClick={() => handleAccept(pickup.id)}
                  data-testid={`button-accept-${pickup.id}`}
                >
                  {isAccepted ? "✅ Accepted" : accepting === pickup.id ? "Accepting…" : pickup.priorityLevel === "high" ? "⚡ Accept Urgent Pickup" : "Accept Pickup"}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {sorted.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <Package className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">No pickups match your filter</p>
            <Button variant="outline" size="sm" className="mt-3" onClick={() => setFilterMode("all")}>Show All</Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
