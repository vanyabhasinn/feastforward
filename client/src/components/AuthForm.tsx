import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertUserSchema, loginSchema, type InsertUser, type LoginUser, type UserRole, type DonorType } from "@shared/schema";
import { Loader2 } from "lucide-react";

type VolunteerType = "student" | "individual";

interface AuthFormProps {
  mode?: "login" | "register";
  onRoleChange?: (role: UserRole) => void;
}

export function AuthForm({ mode = "login", onRoleChange }: AuthFormProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedRole, setSelectedRole] = useState<UserRole>("donor");
  const volunteerType: VolunteerType = "student";
  const [donorType] = useState<DonorType>("home");

  // Form for registration
  const registerForm = useForm<InsertUser>({
    resolver: zodResolver(insertUserSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: selectedRole,
      donorType: undefined,
      organizationName: undefined,
      registrationNumber: undefined,
      volunteerType: undefined,
    },
  });

  // Form for login
  const loginForm = useForm<LoginUser>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Update form when role changes
  useEffect(() => {
    registerForm.setValue("role", selectedRole);
    if (onRoleChange) {
      onRoleChange(selectedRole);
    }
  }, [selectedRole, onRoleChange, registerForm]);

  // Update volunteerType in form when it changes
  useEffect(() => {
    if (selectedRole === "volunteer") {
      registerForm.setValue("volunteerType", volunteerType);
    }
  }, [volunteerType, selectedRole, registerForm]);

  // Update donorType in form when it changes
  useEffect(() => {
    if (selectedRole === "donor") {
      registerForm.setValue("donorType", donorType);
    }
  }, [donorType, selectedRole, registerForm]);

  // Register mutation
  const registerMutation = useMutation({
    mutationFn: async (data: InsertUser) => {
      const response = await apiRequest("POST", "/api/auth/register", data);
      return response.json();
    },
    onSuccess: (data: { user: any; role: UserRole; donorType?: DonorType }) => {
      // Invalidate auth cache to trigger refetch
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      
      toast({
        title: "Account created!",
        description: "Welcome to ShareMeal",
      });
      
      // Redirect based on role and donor type
      if (data.role === "donor") {
        setLocation("/donor-dashboard");
      } else if (data.role === "volunteer") {
        setLocation("/volunteer");
      } else if (data.role === "ngo") {
        setLocation("/dashboard");
      } else {
        setLocation("/dashboard");
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Registration failed",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: async (data: LoginUser) => {
      const response = await apiRequest("POST", "/api/auth/login", data);
      return response.json();
    },
    onSuccess: (data: { user: any; role: UserRole; donorType?: DonorType }) => {
      // Invalidate auth cache to trigger refetch
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      
      toast({
        title: "Welcome back!",
        description: "You've successfully logged in",
      });
      
      // Redirect based on role and donor type
      if (data.role === "donor") {
        setLocation("/donor-dashboard");
      } else if (data.role === "volunteer") {
        setLocation("/volunteer");
      } else if (data.role === "ngo") {
        setLocation("/dashboard");
      } else {
        setLocation("/dashboard");
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Login failed",
        description: error.message || "Invalid email or password",
        variant: "destructive",
      });
    },
  });

  const handleRegisterSubmit = registerForm.handleSubmit((data: InsertUser) => {
    registerMutation.mutate(data);
  });

  const handleLoginSubmit = loginForm.handleSubmit((data) => {
    loginMutation.mutate(data);
  });

  const getRoleColor = () => {
    if (mode === "login") return "text-foreground";
    switch (selectedRole) {
      case "ngo":
        return "text-primary";
      case "donor":
        return "text-[hsl(340,75%,85%)]";
      case "volunteer":
        return "text-[hsl(34,90%,42%)]";
      default:
        return "text-foreground";
    }
  };

  const getRoleBgColor = () => {
    switch (selectedRole) {
      case "ngo":
        return "bg-primary hover:bg-primary/90 border-2 border-primary";
      case "donor":
        return "bg-[hsl(340,70%,75%)] hover:bg-[hsl(340,70%,70%)] text-gray-800 border-2 border-[hsl(340,70%,75%)]";
      case "volunteer":
        return "bg-[hsl(34,90%,42%)] hover:bg-[hsl(34,90%,36%)] border-2 border-[hsl(34,90%,42%)]";
      default:
        return "bg-primary hover:bg-primary/90 border-2 border-primary";
    }
  };

  const getInputFocusClass = () => {
    if (mode === "login") return "";
    switch (selectedRole) {
      case "ngo":
        return "focus-visible:ring-primary";
      case "donor":
        return "focus-visible:ring-[hsl(340,70%,75%)]";
      case "volunteer":
        return "focus-visible:ring-[hsl(34,90%,42%)]";
      default:
        return "focus-visible:ring-primary";
    }
  };

  const isLoading = mode === "register" ? registerMutation.isPending : loginMutation.isPending;

  return (
    <Card className={`w-full ${mode === "register" ? "border-white/30 bg-white/10 backdrop-blur-lg" : "border-foreground/20 bg-card"}`}>
      <div className="p-6">
        <div className="space-y-2 pb-4">
          <h2 
            className={`text-2xl font-bold ${mode === "register" ? `${getRoleColor()} drop-shadow-lg` : "text-foreground"}`}
            style={mode === "register" ? { textShadow: '0 2px 10px rgba(0,0,0,0.5)' } : undefined}
          >
            {mode === "login" ? "Sign In" : "Create Account"}
          </h2>
          <p className={`text-sm font-medium ${mode === "register" ? "text-white/90" : "text-muted-foreground"}`}>
            {mode === "login" 
              ? "Enter your credentials to access your account" 
              : "Choose your role and fill in your details"}
          </p>
        </div>
        {mode === "register" && (
          <Tabs value={selectedRole} onValueChange={(v) => setSelectedRole(v as UserRole)} className="mb-4">
            <TabsList className="flex w-full gap-1 h-auto p-1 bg-white/10">
              <TabsTrigger 
                value="ngo" 
                className={`text-xs py-2 border transition-all duration-200 ${
                  selectedRole === "ngo" 
                    ? "flex-[1.4] bg-primary text-primary-foreground border-primary font-semibold" 
                    : "flex-1 bg-white/20 border-white/30 text-white"
                }`}
                data-testid="tab-ngo"
              >
                NGO
              </TabsTrigger>
              <TabsTrigger 
                value="donor" 
                className={`text-xs py-2 border transition-all duration-200 ${
                  selectedRole === "donor" 
                    ? "flex-[1.4] bg-[hsl(340,70%,75%)] text-gray-800 border-[hsl(340,70%,75%)] font-semibold" 
                    : "flex-1 bg-white/20 border-white/30 text-white"
                }`}
                data-testid="tab-donor"
              >
                Donor
              </TabsTrigger>
              <TabsTrigger 
                value="volunteer" 
                className={`text-xs py-2 border transition-all duration-200 ${
                  selectedRole === "volunteer" 
                    ? "flex-[1.4] bg-[hsl(34,90%,42%)] text-white border-[hsl(34,90%,42%)] font-semibold" 
                    : "flex-1 bg-white/20 border-white/30 text-white"
                }`}
                data-testid="tab-volunteer"
              >
                Volunteer
              </TabsTrigger>
            </TabsList>
          </Tabs>
        )}

        <form onSubmit={mode === "register" ? handleRegisterSubmit : handleLoginSubmit} className="space-y-4">
          {mode === "register" && (
            <>
              <div>
                <Label htmlFor="name" className={mode === "register" ? "text-white" : ""}>Full Name</Label>
                <Input
                  id="name"
                  {...registerForm.register("name")}
                  className={getInputFocusClass()}
                  data-testid="input-name"
                />
                {registerForm.formState.errors.name && (
                  <p className="text-xs text-red-400 mt-1">{registerForm.formState.errors.name.message}</p>
                )}
              </div>

              {selectedRole === "ngo" && (
                <>
                  <div>
                    <Label htmlFor="organizationName" className="text-white">Organization Name</Label>
                    <Input
                      id="organizationName"
                      {...registerForm.register("organizationName")}
                      className={getInputFocusClass()}
                      data-testid="input-organization-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="registrationNumber" className="text-white">Registration Number</Label>
                    <Input
                      id="registrationNumber"
                      {...registerForm.register("registrationNumber")}
                      className={getInputFocusClass()}
                      data-testid="input-registration-number"
                    />
                  </div>
                </>
              )}




            </>
          )}

          <div>
            <Label htmlFor="email" className={mode === "register" ? "text-white" : ""}>Email</Label>
            <Input
              id="email"
              type="email"
              {...(mode === "register" ? registerForm.register("email") : loginForm.register("email"))}
              className={getInputFocusClass()}
              data-testid="input-email"
            />
            {mode === "register" && registerForm.formState.errors.email && (
              <p className="text-xs text-red-400 mt-1">{registerForm.formState.errors.email.message}</p>
            )}
            {mode === "login" && loginForm.formState.errors.email && (
              <p className="text-xs text-red-400 mt-1">{loginForm.formState.errors.email.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="password" className={mode === "register" ? "text-white" : ""}>Password</Label>
            <Input
              id="password"
              type="password"
              {...(mode === "register" ? registerForm.register("password") : loginForm.register("password"))}
              className={getInputFocusClass()}
              data-testid="input-password"
            />
            {mode === "register" && registerForm.formState.errors.password && (
              <p className="text-xs text-red-400 mt-1">{registerForm.formState.errors.password.message}</p>
            )}
            {mode === "login" && loginForm.formState.errors.password && (
              <p className="text-xs text-red-400 mt-1">{loginForm.formState.errors.password.message}</p>
            )}
          </div>

          <Button
            type="submit"
            className={`w-full ${mode === "register" ? getRoleBgColor() : ""}`}
            disabled={isLoading}
            data-testid="button-submit"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {mode === "login" ? "Signing in..." : "Creating account..."}
              </>
            ) : (
              mode === "login" ? "Sign In" : "Create Account"
            )}
          </Button>
        </form>
      </div>
    </Card>
  );
}
