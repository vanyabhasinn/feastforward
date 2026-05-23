import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardRouter } from "@/components/DashboardRouter";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import LearnMore from "@/pages/LearnMore";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Profile from "@/pages/Profile";
import DonorDashboard from "@/pages/DonorDashboard";
import DonorProfile from "@/pages/DonorProfile";
import VolunteerDashboard from "@/pages/VolunteerDashboard";
import MapPage from "@/pages/MapPage";
import HelpPage from "@/pages/HelpPage";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/learn-more" component={LearnMore} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      
      {/* Protected Routes */}
      <Route path="/donor-dashboard">
        <ProtectedRoute allowedRoles={["donor"]} requiredDonorType="home">
          <DonorDashboard />
        </ProtectedRoute>
      </Route>

      <Route path="/donor-profile">
        <ProtectedRoute allowedRoles={["donor"]}>
          <DonorProfile />
        </ProtectedRoute>
      </Route>
      
      <Route path="/dashboard">
        <ProtectedRoute allowedRoles={["ngo", "donor"]}>
          <DashboardRouter />
        </ProtectedRoute>
      </Route>
      
      <Route path="/volunteer/:rest*">
        <ProtectedRoute allowedRoles={["volunteer"]}>
          <VolunteerDashboard />
        </ProtectedRoute>
      </Route>
      
      <Route path="/volunteer">
        <ProtectedRoute allowedRoles={["volunteer"]}>
          <VolunteerDashboard />
        </ProtectedRoute>
      </Route>
      
      <Route path="/profile">
        <ProtectedRoute>
          <Profile />
        </ProtectedRoute>
      </Route>
      
      <Route path="/map">
        <ProtectedRoute>
          <MapPage />
        </ProtectedRoute>
      </Route>

      <Route path="/help">
        <ProtectedRoute>
          <HelpPage />
        </ProtectedRoute>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
