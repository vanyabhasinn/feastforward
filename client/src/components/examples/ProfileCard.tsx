import { ProfileCard } from "../ProfileCard";

export default function ProfileCardExample() {
  return (
    <div className="p-4">
      <ProfileCard
        name="Green Kitchen"
        email="contact@greenkitchen.com"
        role="restaurant"
        stats={[
          { label: "Donations", value: "124" },
          { label: "Meals Shared", value: "2,480" },
          { label: "CO2 Saved", value: "450kg" },
          { label: "Rating", value: "4.9" },
        ]}
      />
    </div>
  );
}
