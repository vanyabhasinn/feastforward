import { useAuth } from "@/hooks/useAuth";
import DonorProfile from "./DonorProfile";
import NgoProfile from "./NgoProfile";
import VolunteerProfile from "./VolunteerProfile";

// Profile page routes to the correct role-based profile
export default function Profile() {
  const { role, isLoading } = useAuth(true);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  // Route to the correct profile based on user role
  if (role === "ngo") return <NgoProfile />;
  if (role === "volunteer") return <VolunteerProfile />;

  // Default: donor profile (both home and restaurant donors)
  return <DonorProfile />;
}
