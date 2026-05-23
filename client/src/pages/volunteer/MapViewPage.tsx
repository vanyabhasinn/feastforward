import { MapView } from "@/components/MapView";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function MapViewPage() {
  const markers = [
    { id: "1", lat: 40.7128, lng: -74.0060, type: "donation" as const, title: "Fresh Sandwiches" },
    { id: "2", lat: 40.7580, lng: -73.9855, type: "donation" as const, title: "Curry & Rice" },
    { id: "3", lat: 40.7489, lng: -73.9680, type: "ngo" as const, title: "Community Food Bank" },
    { id: "4", lat: 40.7614, lng: -73.9776, type: "ngo" as const, title: "Hope Shelter" },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Map View</h1>
        <p className="text-muted-foreground">Find donations and delivery locations near you</p>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="gap-1 space-y-0 pb-3">
          <CardTitle>Nearby Donations & Drop-off Points</CardTitle>
          <CardDescription>
            Blue markers: Available donations • Purple markers: NGO locations
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="h-[600px]">
            <MapView markers={markers} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
