import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, MapPin, Package, Phone, User, Wifi, CheckCircle2 } from "lucide-react";
import { useWebSocket } from "@/hooks/useWebSocket";
import type { Donation } from "@shared/schema";

type Assignment = {
  id: string;
  title: string;
  donor: string;
  contactPerson: string;
  contactPhone: string;
  quantity: string;
  pickupLocation: string;
  deliveryLocation: string;
  pickupTime: string;
  status: "volunteer_accepted" | "picked_up" | "delivered";
};

const STATUS_STEPS = ["volunteer_accepted", "picked_up", "delivered"] as const;
const STATUS_LABELS: Record<string, string> = {
  volunteer_accepted: "Volunteer Accepted",
  picked_up: "Food Picked Up",
  delivered: "Delivered",
};
const STATUS_COLORS: Record<string, string> = {
  volunteer_accepted: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  picked_up: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  delivered: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
};

export default function MyAssignments() {
  const [wsConnected, setWsConnected] = useState(false);
  const [statusUpdates, setStatusUpdates] = useState<Record<string, string>>({});

  const mockAssignments: Assignment[] = [
    {
      id: "1", title: "Fresh Sandwiches & Salads", donor: "Downtown Kitchen",
      contactPerson: "John Smith", contactPhone: "+1 (555) 123-4567",
      quantity: "20 servings", pickupLocation: "123 Main St, Downtown",
      deliveryLocation: "Community Food Bank, 555 Charity Ln",
      pickupTime: "Today, 3:00 PM", status: "volunteer_accepted",
    },
    {
      id: "2", title: "Vegetable Curry & Rice", donor: "Spice Garden Restaurant",
      contactPerson: "Sarah Johnson", contactPhone: "+1 (555) 987-6543",
      quantity: "15 servings", pickupLocation: "456 Oak Ave",
      deliveryLocation: "Hope Shelter, 333 Hope St",
      pickupTime: "Tomorrow, 12:00 PM", status: "volunteer_accepted",
    },
  ];

  useWebSocket((event, data: any) => {
    if (event === "connected") setWsConnected(true);
    if (event === "donation_status_updated") {
      setStatusUpdates((prev) => ({ ...prev, [data.donationId]: data.status }));
    }
  });

  const updateStatus = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/donations/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setStatusUpdates((prev) => ({ ...prev, [id]: newStatus }));
      }
    } catch (e) {
      // optimistic update anyway for demo
      setStatusUpdates((prev) => ({ ...prev, [id]: newStatus }));
    }
  };

  const getNextStatus = (current: string): { label: string; value: string } | null => {
    const idx = STATUS_STEPS.indexOf(current as any);
    if (idx < STATUS_STEPS.length - 1) {
      const next = STATUS_STEPS[idx + 1];
      return { label: STATUS_LABELS[next], value: next };
    }
    return null;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Assignments</h1>
          <p className="text-muted-foreground">Your accepted pickup and delivery tasks</p>
        </div>
        {wsConnected && (
          <span className="flex items-center gap-1 text-xs text-green-600 mt-1">
            <Wifi className="h-3 w-3" /> Live updates
          </span>
        )}
      </div>

      {mockAssignments.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Package className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Active Assignments</h3>
            <p className="text-muted-foreground text-center mb-4">
              You haven't accepted any pickups yet. Check Available Pickups to get started!
            </p>
            <Button data-testid="button-browse-pickups">Browse Available Pickups</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {mockAssignments.map((assignment) => {
            const currentStatus = statusUpdates[assignment.id] ?? assignment.status;
            const nextStep = getNextStatus(currentStatus);
            const currentIdx = STATUS_STEPS.indexOf(currentStatus as any);

            return (
              <Card key={assignment.id} data-testid={`card-assignment-${assignment.id}`}>
                <CardHeader className="gap-1 space-y-0 pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{assignment.title}</CardTitle>
                      <CardDescription>{assignment.donor}</CardDescription>
                    </div>
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[currentStatus] ?? ""}`}
                      data-testid={`badge-status-${assignment.id}`}
                    >
                      {STATUS_LABELS[currentStatus] ?? currentStatus}
                    </span>
                  </div>

                  {/* Real-time status timeline */}
                  <div className="flex items-center gap-1 pt-2">
                    {STATUS_STEPS.map((step, i) => (
                      <div key={step} className="flex items-center gap-1">
                        <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          currentIdx >= i
                            ? "bg-[hsl(340,70%,75%)] text-gray-800"
                            : "bg-muted text-muted-foreground"
                        }`}>
                          {currentIdx > i ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
                        </div>
                        {i < STATUS_STEPS.length - 1 && (
                          <div className={`h-1 w-8 rounded ${currentIdx > i ? "bg-[hsl(340,70%,75%)]" : "bg-muted"}`} />
                        )}
                      </div>
                    ))}
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <User className="h-4 w-4" /><span>{assignment.contactPerson}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="h-4 w-4" /><span>{assignment.contactPhone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Package className="h-4 w-4" /><span>{assignment.quantity}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-4 w-4" /><span>Pickup: {assignment.pickupTime}</span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Pickup From:</p>
                      <div className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 text-primary mt-0.5" />
                        <span className="text-sm">{assignment.pickupLocation}</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Deliver To:</p>
                      <div className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 text-green-600 mt-0.5" />
                        <span className="text-sm">{assignment.deliveryLocation}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button variant="outline" className="flex-1" data-testid={`button-contact-${assignment.id}`}>
                      Contact Donor
                    </Button>
                    {nextStep && (
                      <Button
                        className="flex-1 bg-[hsl(340,70%,75%)] hover:bg-[hsl(340,70%,70%)] text-gray-800"
                        onClick={() => updateStatus(assignment.id, nextStep.value)}
                        data-testid={`button-status-${assignment.id}`}
                      >
                        Mark: {nextStep.label}
                      </Button>
                    )}
                    {currentStatus === "delivered" && (
                      <Button className="flex-1 bg-green-600 hover:bg-green-700 text-white" disabled>
                        ✅ Delivered
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
