import { DonationCard } from "../DonationCard";
import restaurantImg from "@assets/generated_images/Restaurant_food_donation_prep_0dedc83f.png";

export default function DonationCardExample() {
  return (
    <div className="p-4 max-w-sm">
      <DonationCard
        id="1"
        title="Fresh Sandwiches & Salads"
        description="Assorted sandwiches and fresh salads from lunch service"
        quantity="20 servings"
        imageUrl={restaurantImg}
        location="Downtown Community Kitchen, 123 Main St"
        expiryTime="2 hours"
        status="available"
        actionLabel="Pick Up"
        onAction={() => console.log("Pickup requested")}
      />
    </div>
  );
}
