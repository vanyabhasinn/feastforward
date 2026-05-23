import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { useEffect } from "react";
import RestaurantDonorDashboard from "@/pages/Dashboard";
import NgoDashboard from "@/pages/NgoDashboard";

export function DashboardRouter() {
  const { role, donorType, isLoading } = useAuth(true);
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && role) {
      if (role === "ngo") {
        // NGOs stay on /dashboard - it will show NgoDashboard
        return;
      } else if (role === "donor") {
        // Restaurant donors stay on /dashboard - it will show RestaurantDonorDashboard
        // Home donors should go to /donor-dashboard
        if (donorType === "home") {
          setLocation("/donor-dashboard");
        }
      } else if (role === "volunteer") {
        setLocation("/volunteer");
      }
    }
  }, [isLoading, role, donorType, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Show the appropriate dashboard based on role
  if (role === "ngo") {
    return <NgoDashboard />;
  } else if (role === "donor" && donorType === "restaurant") {
    return <RestaurantDonorDashboard />;
  }

  // Fallback (shouldn't reach here due to redirects)
  return null;
}
