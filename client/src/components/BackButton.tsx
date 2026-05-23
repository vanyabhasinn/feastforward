import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

interface BackButtonProps {
  className?: string;
  fallbackPath?: string;
}

export function BackButton({ className = "", fallbackPath = "/" }: BackButtonProps) {
  const [, setLocation] = useLocation();

  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      setLocation(fallbackPath);
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleBack}
      className={className}
      data-testid="button-back"
    >
      <ArrowLeft className="h-5 w-5" />
    </Button>
  );
}
