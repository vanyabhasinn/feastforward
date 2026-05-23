import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin } from "lucide-react";

interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  type: "donation" | "ngo" | "rider";
  title: string;
}

const markerColors = {
  donation: "bg-green-500",
  ngo: "bg-blue-500",
  rider: "bg-orange-500",
};

const markerLabels = {
  donation: "Available Donation",
  ngo: "NGO Location",
  rider: "Rider",
};

export function MapView({ markers = [] }: { markers?: MapMarker[] }) {
  return (
    <Card className="overflow-hidden">
      <div className="relative h-[500px] bg-muted/30">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <MapPin className="w-12 h-12 mx-auto mb-2 text-muted-foreground" />
            <p className="text-muted-foreground">Map view will be integrated with Google Maps API</p>
            <div className="flex gap-2 mt-4 justify-center flex-wrap">
              <Badge className="bg-green-500 text-white">Available Donations</Badge>
              <Badge className="bg-blue-500 text-white">NGO Locations</Badge>
              <Badge className="bg-orange-500 text-white">Riders</Badge>
            </div>
          </div>
        </div>
        
        <div className="absolute top-4 right-4 space-y-2">
          {markers.map((marker) => (
            <Badge 
              key={marker.id}
              className={`${markerColors[marker.type]} text-white`}
            >
              {marker.title}
            </Badge>
          ))}
        </div>
      </div>
    </Card>
  );
}
