import { Home, MapIcon, User, HelpCircle } from "lucide-react";
import { Link, useLocation } from "wouter";

const navItems = [
  { icon: Home, label: "Home", path: "/dashboard" },
  { icon: MapIcon, label: "Map", path: "/map" },
  { icon: User, label: "Profile", path: "/profile" },
  { icon: HelpCircle, label: "Help", path: "/help" },
];

export function MobileNav() {
  const [location] = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border md:hidden safe-area-bottom">
      <div className="flex justify-around items-center h-14">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path;

          return (
            <Link key={item.path} href={item.path}>
              <button
                className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 transition-colors min-w-[60px] ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
                data-testid={`nav-${item.label.toLowerCase()}`}
              >
                <Icon className={`h-5 w-5 ${isActive ? "fill-current" : ""}`} />
                <span className="text-[10px] leading-tight">{item.label}</span>
              </button>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
