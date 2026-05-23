import { AuthForm } from "@/components/AuthForm";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Link, useLocation } from "wouter";
import { BackButton } from "@/components/BackButton";
import { useState, useEffect } from "react";
import ngoImage from "@assets/generated_images/NGO_food_organization_8027c62d.png";
import donorImage from "@assets/generated_images/Individual_donor_kitchen_packing_77771c54.png";
import volunteerImage from "@assets/generated_images/Food_delivery_rider_2d1b4060.png";

export default function Register() {
  const [location] = useLocation();
  const [backgroundImage, setBackgroundImage] = useState(donorImage);

  useEffect(() => {
    const params = new URLSearchParams(location.split('?')[1]);
    const role = params.get('role');
    
    switch (role) {
      case 'ngo':
        setBackgroundImage(ngoImage);
        break;
      case 'volunteer':
        setBackgroundImage(volunteerImage);
        break;
      case 'donor':
      default:
        setBackgroundImage(donorImage);
        break;
    }
  }, [location]);

  return (
    <div className="min-h-screen flex items-center justify-center relative py-8 px-4 overflow-hidden">
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${backgroundImage})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-black/60 to-black/70 backdrop-blur-sm" />
      <div className="absolute top-3 left-3 flex items-center gap-2 z-50">
        <BackButton fallbackPath="/" className="text-white hover:bg-white/10" />
      </div>
      <div className="absolute top-3 right-3 z-50">
        <ThemeToggle className="text-white hover:bg-white/10" />
      </div>
      <div className="w-full max-w-sm pt-12 relative z-10">
        <AuthForm mode="register" onRoleChange={(role) => {
          switch (role) {
            case 'ngo':
              setBackgroundImage(ngoImage);
              break;
            case 'volunteer':
              setBackgroundImage(volunteerImage);
              break;
            case 'donor':
            default:
              setBackgroundImage(donorImage);
              break;
          }
        }} />
        <p className="text-center mt-4 text-sm text-white/80">
          Already have an account?{" "}
          <Link href="/login" className="text-white font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
