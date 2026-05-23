import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useEffect } from "react";
import type { UserRole, SafeUser, DonorType } from "@shared/schema";

interface AuthResponse {
  user: SafeUser;
  role: UserRole;
  donorType?: DonorType;
}

export function useAuth(requireAuth: boolean = false) {
  const [, setLocation] = useLocation();

  const { data, isLoading, error } = useQuery<AuthResponse>({
    queryKey: ["/api/auth/me"],
    retry: false,
    refetchOnMount: true, // Always refetch on mount to get fresh auth state
    staleTime: 0, // Always treat as stale to ensure fresh checks
  });

  useEffect(() => {
    if (requireAuth && !isLoading && (error || !data)) {
      setLocation("/login");
    }
  }, [requireAuth, isLoading, error, data, setLocation]);

  return {
    user: data?.user,
    role: data?.role,
    donorType: data?.donorType,
    isLoading,
    isAuthenticated: !!data,
  };
}
