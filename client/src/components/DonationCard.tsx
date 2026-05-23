import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, MapPin, Package } from "lucide-react";

export type DonationStatus = "available" | "picked" | "delivered";

export interface DonationCardProps {
  id: string;
  title: string;
  description: string;
  quantity: string;
  imageUrl: string;
  location: string;
  expiryTime: string;
  status: DonationStatus;
  onAction?: () => void;
  actionLabel?: string;
}

const statusConfig: Record<DonationStatus, { label: string; variant: "default" | "secondary" | "outline" }> = {
  available: { label: "Available", variant: "default" },
  picked: { label: "In Transit", variant: "secondary" },
  delivered: { label: "Delivered", variant: "outline" },
};

export function DonationCard({
  id,
  title,
  description,
  quantity,
  imageUrl,
  location,
  expiryTime,
  status,
  onAction,
  actionLabel,
}: DonationCardProps) {
  const statusInfo = statusConfig[status];

  return (
    <Card className="overflow-hidden hover-elevate" data-testid={`card-donation-${id}`}>
      <div className="relative aspect-[4/3] overflow-hidden">
        <img 
          src={imageUrl} 
          alt={title}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-2 right-2">
          <Badge variant={statusInfo.variant} className="text-xs">
            {statusInfo.label}
          </Badge>
        </div>
      </div>
      <CardContent className="p-3">
        <h3 className="font-semibold text-base mb-1" data-testid={`text-title-${id}`}>
          {title}
        </h3>
        <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
          {description}
        </p>
        <div className="space-y-1.5 mb-3">
          <div className="flex items-center gap-1.5 text-xs">
            <Package className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
            <span className="font-medium">{quantity}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <MapPin className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
            <span className="truncate text-muted-foreground">{location}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <Clock className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
            <span className="font-medium">{expiryTime}</span>
          </div>
        </div>
        {onAction && actionLabel && (
          <Button 
            className="w-full text-sm h-9" 
            onClick={onAction}
            data-testid={`button-action-${id}`}
          >
            {actionLabel}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
