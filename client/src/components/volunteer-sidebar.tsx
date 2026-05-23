import { Package, ClipboardList, Map, Calendar, TrendingUp, Home, Trophy } from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
} from "@/components/ui/sidebar";

const menuItems = [
  {
    title: "Available Pickups",
    url: "/volunteer/available-pickups",
    icon: Package,
  },
  {
    title: "My Assignments",
    url: "/volunteer/my-assignments",
    icon: ClipboardList,
  },
  {
    title: "Map View",
    url: "/volunteer/map",
    icon: Map,
  },
  {
    title: "Schedule",
    url: "/volunteer/schedule",
    icon: Calendar,
  },
  {
    title: "Impact",
    url: "/volunteer/impact",
    icon: TrendingUp,
  },
  {
    title: "Leaderboard",
    url: "/volunteer/leaderboard",
    icon: Trophy,
  },
];

export function VolunteerSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="p-4 border-b border-border">
        <Link href="/">
          <div className="flex items-center gap-2 hover-elevate active-elevate-2 p-2 rounded-md cursor-pointer">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">S</span>
            </div>
            <div>
              <h1 className="font-serif font-bold text-base leading-tight">ShareMeal</h1>
              <p className="text-xs text-muted-foreground leading-tight">Volunteer</p>
            </div>
          </div>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    data-testid={`sidebar-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild data-testid="sidebar-home">
                  <Link href="/">
                    <Home className="h-4 w-4" />
                    <span>Back to Home</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
