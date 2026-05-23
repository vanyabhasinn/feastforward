import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { useEffect } from "react";
import type { UserRole, DonorType } from "@shared/schema";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
  requiredDonorType?: DonorType | DonorType[];
}

export function ProtectedRoute({ children, allowedRoles, requiredDonorType }: ProtectedRouteProps) {
  const { user, role, donorType, isLoading, isAuthenticated } = useAuth(true);
  const [, setLocation] = useLocation();

  // Helper function to check if donor type matches requirement
  const isDonorTypeAllowed = () => {
    if (!requiredDonorType || role !== "donor") return true;
    if (Array.isArray(requiredDonorType)) {
      return donorType && requiredDonorType.includes(donorType);
    }
    return donorType === requiredDonorType;
  };

  useEffect(() => {
    if (!isLoading && isAuthenticated && role) {
      // Check role access
      const hasRoleAccess = !allowedRoles || allowedRoles.includes(role);
      
      // Check donor type access (only relevant for donors)
      const hasDonorTypeAccess = isDonorTypeAllowed();
      
      // If user doesn't have access, redirect to their appropriate dashboard
      if (!hasRoleAccess || !hasDonorTypeAccess) {
        if (role === "donor") {
          setLocation(donorType === "restaurant" ? "/dashboard" : "/donor-dashboard");
        } else if (role === "ngo") {
          setLocation("/dashboard");
        } else if (role === "volunteer") {
          setLocation("/volunteer");
        } else {
          setLocation("/dashboard");
        }
      }
    }
  }, [isLoading, isAuthenticated, role, donorType, allowedRoles, requiredDonorType, setLocation]);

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

  if (!isAuthenticated) {
    return null; // Redirect happens in useAuth hook
  }

  // Check access before rendering
  const hasRoleAccess = !allowedRoles || (role && allowedRoles.includes(role));
  const hasDonorTypeAccess = isDonorTypeAllowed();

  if (!hasRoleAccess || !hasDonorTypeAccess) {
    return null; // Redirect happens in useEffect above
  }

  return <>{children}</>;
}
