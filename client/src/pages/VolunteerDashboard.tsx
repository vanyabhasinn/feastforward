import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { VolunteerSidebar } from "@/components/volunteer-sidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowLeft, User } from "lucide-react";
import { Switch, Route } from "wouter";
import AvailablePickups from "./volunteer/AvailablePickups";
import MyAssignments from "./volunteer/MyAssignments";
import MapViewPage from "./volunteer/MapViewPage";
import Schedule from "./volunteer/Schedule";
import Impact from "./volunteer/Impact";
import Leaderboard from "./volunteer/Leaderboard";

export default function VolunteerDashboard() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <VolunteerSidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between gap-2 p-3 border-b border-border">
            <div className="flex items-center gap-2">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <Link href="/">
                <Button variant="ghost" size="icon" data-testid="button-back-home">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link href="/profile">
                <Button variant="outline" size="sm" data-testid="button-profile">
                  <User className="h-4 w-4 mr-1" />
                  Profile
                </Button>
              </Link>
            </div>
          </header>
          <main className="flex-1 overflow-auto p-6">
            <Switch>
              <Route path="/volunteer/available-pickups" component={AvailablePickups} />
              <Route path="/volunteer/my-assignments" component={MyAssignments} />
              <Route path="/volunteer/map" component={MapViewPage} />
              <Route path="/volunteer/schedule" component={Schedule} />
              <Route path="/volunteer/impact" component={Impact} />
              <Route path="/volunteer/leaderboard" component={Leaderboard} />
              <Route path="/volunteer" component={AvailablePickups} />
            </Switch>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
