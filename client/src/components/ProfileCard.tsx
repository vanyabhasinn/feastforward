import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit } from "lucide-react";

interface ProfileCardProps {
  name: string;
  email: string;
  role: "restaurant" | "donor" | "rider" | "ngo";
  stats?: { label: string; value: string }[];
}

const roleColors = {
  restaurant: "bg-orange-500",
  donor: "bg-blue-500",
  rider: "bg-green-500",
  ngo: "bg-purple-500",
};

const roleLabels = {
  restaurant: "Restaurant",
  donor: "Individual Donor",
  rider: "Volunteer Rider",
  ngo: "NGO Partner",
};

export function ProfileCard({ name, email, role, stats = [] }: ProfileCardProps) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pb-3">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <Avatar className="h-12 w-12 flex-shrink-0">
            <AvatarFallback className={`${roleColors[role]} text-white text-base`}>
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-bold truncate" data-testid="text-profile-name">
              {name}
            </h2>
            <p className="text-xs text-muted-foreground truncate" data-testid="text-profile-email">
              {email}
            </p>
            <Badge className="mt-1 text-xs" variant="secondary">
              {roleLabels[role]}
            </Badge>
          </div>
        </div>
        <Button variant="outline" size="icon" className="h-8 w-8 flex-shrink-0" data-testid="button-edit-profile">
          <Edit className="h-3.5 w-3.5" />
        </Button>
      </CardHeader>
      {stats.length > 0 && (
        <CardContent className="pt-2">
          <div className="grid grid-cols-2 gap-3">
            {stats.map((stat, index) => (
              <div key={index} className="text-center p-2 rounded-lg bg-muted/30">
                <div className="text-lg font-bold text-foreground">{stat.value}</div>
                <div className="text-xs text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  );
}
