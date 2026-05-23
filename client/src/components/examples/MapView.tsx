import { MapView } from "../MapView";

export default function MapViewExample() {
  return (
    <div className="p-4">
      <MapView
        markers={[
          { id: "1", lat: 40.7128, lng: -74.0060, type: "donation", title: "Fresh Food" },
          { id: "2", lat: 40.7580, lng: -73.9855, type: "ngo", title: "Community Center" },
          { id: "3", lat: 40.7489, lng: -73.9680, type: "rider", title: "John (Rider)" },
        ]}
      />
    </div>
  );
}
