import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, MapPin } from "lucide-react";

export default function Schedule() {
  const mockSchedule = [
    {
      id: "1",
      date: "Today",
      time: "3:00 PM - 4:00 PM",
      title: "Fresh Sandwiches & Salads",
      location: "Downtown Kitchen → Community Food Bank",
      status: "confirmed" as const,
    },
    {
      id: "2",
      date: "Tomorrow",
      time: "12:00 PM - 1:00 PM",
      title: "Vegetable Curry & Rice",
      location: "Spice Garden → Hope Shelter",
      status: "pending" as const,
    },
    {
      id: "3",
      date: "Friday, Nov 15",
      time: "5:30 PM - 6:30 PM",
      title: "Pasta & Bread",
      location: "Italian Bistro → Youth Center",
      status: "confirmed" as const,
    },
  ];

  const upcomingShifts = [
    {
      id: "1",
      day: "Monday",
      time: "2:00 PM - 6:00 PM",
      location: "Downtown Area",
    },
    {
      id: "2",
      day: "Wednesday",
      time: "12:00 PM - 4:00 PM",
      location: "West Side",
    },
    {
      id: "3",
      day: "Saturday",
      time: "10:00 AM - 2:00 PM",
      location: "City Center",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Schedule</h1>
        <p className="text-muted-foreground">Your upcoming pickups and volunteer shifts</p>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Scheduled Pickups</h2>
        <div className="space-y-3">
          {mockSchedule.map((item) => (
            <Card key={item.id} data-testid={`card-schedule-${item.id}`}>
              <CardHeader className="gap-1 space-y-0 pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <CardTitle className="text-base">{item.title}</CardTitle>
                    <CardDescription className="flex items-center gap-1 mt-1">
                      <Calendar className="h-3 w-3" />
                      {item.date}
                    </CardDescription>
                  </div>
                  <Badge
                    variant={item.status === "confirmed" ? "default" : "outline"}
                    data-testid={`badge-status-${item.id}`}
                  >
                    {item.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>{item.time}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{item.location}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="space-y-4 pt-4 border-t">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Regular Volunteer Shifts</h2>
          <Button variant="outline" size="sm" data-testid="button-manage-shifts">
            Manage Shifts
          </Button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {upcomingShifts.map((shift) => (
            <Card key={shift.id} data-testid={`card-shift-${shift.id}`}>
              <CardHeader className="gap-1 space-y-0 pb-2">
                <CardTitle className="text-base">{shift.day}</CardTitle>
                <CardDescription>{shift.time}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{shift.location}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
