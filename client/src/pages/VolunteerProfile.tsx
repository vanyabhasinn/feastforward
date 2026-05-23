import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BackButton } from "@/components/BackButton";
import { apiRequest } from "@/lib/queryClient";
import { useToast as useToastHook } from "@/hooks/use-toast";
import {
  User, Mail, Phone, MapPin, Edit3, Save, X,
  Truck, Star, Clock, CheckCircle2, Trophy,
  TrendingUp, Camera, Calendar, Zap, Award,
} from "lucide-react";

const PICKUP_HISTORY = [
  { id: 1, donor: "Spice Garden Restaurant", item: "Vegetable Curry", date: "2025-01-15", distance: "2.3 km", status: "delivered" },
  { id: 2, donor: "Downtown Bakery", item: "Bread & Pastries", date: "2025-01-14", distance: "1.8 km", status: "delivered" },
  { id: 3, donor: "City Hotel Kitchen", item: "Mixed Sandwiches", date: "2025-01-12", distance: "3.1 km", status: "delivered" },
  { id: 4, donor: "Home Donor – Priya S.", item: "Dal & Rice", date: "2025-01-10", distance: "4.2 km", status: "delivered" },
];

const LEADERBOARD = [
  { rank: 1, name: "Arjun Mehta", deliveries: 31, meals: 248, rating: 4.9, badge: "🏆", type: "Student" },
  { rank: 2, name: "Priya Sharma", deliveries: 27, meals: 216, rating: 4.8, badge: "🥈", type: "Individual" },
  { rank: 3, name: "Rahul Verma", deliveries: 24, meals: 192, rating: 4.7, badge: "🥉", type: "Student" },
  { rank: 4, name: "Sneha Patel", deliveries: 19, meals: 152, rating: 4.6, badge: "⭐", type: "Individual" },
  { rank: 5, name: "Karan Gupta", deliveries: 16, meals: 128, rating: 4.5, badge: "⭐", type: "Student" },
];

const ASSIGNED_DELIVERIES = [
  { id: 1, donor: "Sunrise Bakery", item: "Assorted Pastries", pickup: "9:00 AM Today", location: "12 Baker St", status: "pending" },
  { id: 2, donor: "Green Kitchen", item: "Dal Makhani – 15 portions", pickup: "1:00 PM Today", location: "45 Market Rd", status: "in_progress" },
];

const STATUS_COLORS: Record<string, string> = {
  delivered: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  in_progress: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
};

const AVAILABILITY_OPTIONS = ["available", "on_route", "picked_up", "delivered"] as const;
type AvailabilityOption = typeof AVAILABILITY_OPTIONS[number];

const AVAILABILITY_COLORS: Record<string, string> = {
  available: "bg-green-100 text-green-800 border-green-300",
  on_route: "bg-blue-100 text-blue-800 border-blue-300",
  picked_up: "bg-purple-100 text-purple-800 border-purple-300",
  delivered: "bg-gray-100 text-gray-800 border-gray-300",
};

export default function VolunteerProfile() {
  const { user } = useAuth(true);
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    profileImage: "",
    volunteerStatus: "available" as AvailabilityOption,
  });

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name ?? "",
        phone: (user as any).phone ?? "",
        address: (user as any).address ?? "",
        profileImage: (user as any).profileImage ?? "",
        volunteerStatus: ((user as any).volunteerStatus as AvailabilityOption) ?? "available",
      });
    }
  }, [user]);

  const [originalForm, setOriginalForm] = useState({ ...form });

  const handleEdit = () => {
    setOriginalForm({ ...form });
    setIsEditing(true);
  };

  const handleCancel = () => {
    setForm({ ...originalForm });
    setIsEditing(false);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await apiRequest("PATCH", "/api/profile/update", form);
      toast({ title: "Profile updated!", description: "Your volunteer profile has been saved." });
      setIsEditing(false);
    } catch {
      toast({ title: "Save failed", description: "Please try again.", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateAvailability = async (status: AvailabilityOption) => {
    setForm(p => ({ ...p, volunteerStatus: status }));
    try {
      await apiRequest("PATCH", "/api/profile/update", { volunteerStatus: status });
      toast({ title: "Availability updated!", description: `Status set to: ${status.replace("_", " ")}` });
    } catch {
      toast({ title: "Update failed", variant: "destructive" });
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setForm(p => ({ ...p, profileImage: reader.result as string }));
    reader.readAsDataURL(file);
  };

  const initials = form.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) || "V";
  const joinedDate = (user as any)?.joinedDate ? new Date((user as any).joinedDate).toLocaleDateString("en-IN", { month: "long", year: "numeric" }) : "Jan 2025";

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-border px-3 py-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BackButton fallbackPath="/volunteer" />
            <h1 className="font-serif font-bold text-base">Volunteer Profile</h1>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {!isEditing ? (
              <Button size="sm" onClick={handleEdit} className="h-8 text-xs">
                <Edit3 className="h-3 w-3 mr-1" /> Edit Profile
              </Button>
            ) : (
              <div className="flex gap-1">
                <Button size="sm" onClick={handleSave} disabled={isSaving} className="h-8 text-xs">
                  <Save className="h-3 w-3 mr-1" /> {isSaving ? "Saving..." : "Save"}
                </Button>
                <Button size="sm" variant="outline" onClick={handleCancel} className="h-8 text-xs">
                  <X className="h-3 w-3" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="px-3 py-4 space-y-4">
        {/* Profile Card */}
        <Card className="border-2 border-[hsl(34,90%,42%)]/30">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              {/* Avatar */}
              <div className="relative shrink-0">
                <div className="h-20 w-20 rounded-full bg-[hsl(34,90%,42%)] flex items-center justify-center overflow-hidden border-2 border-[hsl(34,90%,42%)]">
                  {form.profileImage ? (
                    <img src={form.profileImage} alt="Profile" className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-white font-bold text-2xl">{initials}</span>
                  )}
                </div>
                {isEditing && (
                  <label className="absolute -bottom-1 -right-1 bg-foreground text-background rounded-full p-1 cursor-pointer hover:bg-foreground/80">
                    <Camera className="h-3 w-3" />
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                )}
              </div>

              <div className="flex-1 min-w-0">
                {isEditing ? (
                  <div>
                    <Label className="text-xs text-muted-foreground">Full Name</Label>
                    <Input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="h-8 text-sm mt-1" placeholder="Your name" />
                  </div>
                ) : (
                  <>
                    <h2 className="text-xl font-bold leading-tight">{form.name || "Volunteer"}</h2>
                    <p className="text-sm text-muted-foreground capitalize">{user?.volunteerType ?? "Volunteer"}</p>
                  </>
                )}
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <Badge className="bg-[hsl(34,90%,42%)] text-white text-xs">🚴 Volunteer</Badge>
                  <Badge className={`text-xs border ${AVAILABILITY_COLORS[form.volunteerStatus]}`}>
                    {form.volunteerStatus === "available" ? "✅" : "🚴"} {form.volunteerStatus.replace("_", " ")}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Contact Info */}
            <div className="mt-4 space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-muted-foreground">{user?.email}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-muted-foreground">Joined: {joinedDate}</span>
              </div>

              {isEditing ? (
                <>
                  <div>
                    <Label className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="h-3 w-3" /> Phone</Label>
                    <Input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} className="h-8 text-sm mt-1" placeholder="+91 98765 43210" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" /> Address</Label>
                    <Input value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))} className="h-8 text-sm mt-1" placeholder="Your address" />
                  </div>
                </>
              ) : (
                <>
                  {form.phone && <div className="flex items-center gap-2 text-sm"><Phone className="h-4 w-4 text-muted-foreground shrink-0" /><span>{form.phone}</span></div>}
                  {form.address && <div className="flex items-center gap-2 text-sm"><MapPin className="h-4 w-4 text-muted-foreground shrink-0" /><span>{form.address}</span></div>}
                  {!form.phone && !form.address && (
                    <p className="text-xs text-muted-foreground">Click Edit Profile to add contact info</p>
                  )}
                </>
              )}
            </div>

            {/* Update Availability */}
            {!isEditing && (
              <div className="mt-4">
                <p className="text-xs font-medium text-muted-foreground mb-2">Update Availability</p>
                <div className="grid grid-cols-2 gap-2">
                  {AVAILABILITY_OPTIONS.map(opt => (
                    <button
                      key={opt}
                      onClick={() => handleUpdateAvailability(opt)}
                      className={`text-xs px-3 py-2 rounded-lg border font-medium transition-colors ${
                        form.volunteerStatus === opt
                          ? AVAILABILITY_COLORS[opt] + " font-bold"
                          : "bg-muted text-muted-foreground border-border hover:border-foreground"
                      }`}
                    >
                      {opt.replace("_", " ")}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: Truck, label: "Deliveries Done", value: "47", color: "text-[hsl(34,90%,42%)]" },
            { icon: TrendingUp, label: "Distance Covered", value: "186 km", color: "text-indigo-500" },
            { icon: Star, label: "Pickup Rating", value: "4.8 / 5", color: "text-yellow-500" },
            { icon: Zap, label: "Meals Delivered", value: "376", color: "text-green-500" },
          ].map(({ icon: Icon, label, value, color }) => (
            <Card key={label}>
              <CardHeader className="pb-1 pt-3 px-3">
                <div className="flex items-center gap-1">
                  <Icon className={`h-4 w-4 ${color}`} />
                  <CardTitle className={`text-2xl font-bold ${color}`}>{value}</CardTitle>
                </div>
                <CardDescription className="text-xs">{label}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>

        {/* Tabs */}
        <Tabs defaultValue="pickups">
          <TabsList className="w-full grid grid-cols-4 h-auto p-1">
            <TabsTrigger value="pickups" className="text-xs py-2">
              <Clock className="h-3 w-3 mr-1" />History
            </TabsTrigger>
            <TabsTrigger value="assigned" className="text-xs py-2">
              <Truck className="h-3 w-3 mr-1" />Assigned
            </TabsTrigger>
            <TabsTrigger value="leaderboard" className="text-xs py-2">
              <Trophy className="h-3 w-3 mr-1" />Board
            </TabsTrigger>
            <TabsTrigger value="settings" className="text-xs py-2">
              <Edit3 className="h-3 w-3 mr-1" />Settings
            </TabsTrigger>
          </TabsList>

          {/* Pickup History */}
          <TabsContent value="pickups" className="mt-3 space-y-2">
            <h3 className="text-sm font-semibold px-1">Pickup History</h3>
            {PICKUP_HISTORY.map(p => (
              <Card key={p.id}>
                <CardContent className="py-3 px-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{p.item}</p>
                      <p className="text-xs text-muted-foreground">{p.donor}</p>
                      <p className="text-xs text-muted-foreground">{p.date} • {p.distance}</p>
                    </div>
                    <Badge className={`text-xs ${STATUS_COLORS[p.status]}`}>{p.status}</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* Assigned Deliveries */}
          <TabsContent value="assigned" className="mt-3 space-y-2">
            <h3 className="text-sm font-semibold px-1">Assigned Deliveries</h3>
            {ASSIGNED_DELIVERIES.map(d => (
              <Card key={d.id} className="border-l-4 border-l-[hsl(34,90%,42%)]">
                <CardContent className="py-3 px-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium">{d.item}</p>
                      <p className="text-xs text-muted-foreground">{d.donor}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <MapPin className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">{d.location}</span>
                      </div>
                      <div className="flex items-center gap-1 mt-1">
                        <Clock className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">{d.pickup}</span>
                      </div>
                    </div>
                    <Badge className={`text-xs ${STATUS_COLORS[d.status]}`}>
                      {d.status.replace("_", " ")}
                    </Badge>
                  </div>
                  <Button size="sm" className="mt-3 w-full text-xs bg-[hsl(34,90%,42%)] hover:bg-[hsl(34,90%,36%)]">
                    <CheckCircle2 className="h-3 w-3 mr-1" /> Mark Delivered
                  </Button>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* Leaderboard – moved from NGO Dashboard */}
          <TabsContent value="leaderboard" className="mt-3 space-y-3">
            <div className="flex items-center gap-2 px-1">
              <Trophy className="h-5 w-5 text-yellow-500" />
              <h3 className="text-sm font-semibold">Volunteer Leaderboard</h3>
            </div>

            {/* Top 3 podium */}
            <Card className="bg-gradient-to-b from-yellow-50 to-background dark:from-yellow-950/20">
              <CardContent className="pt-4 pb-3">
                <div className="flex items-end justify-center gap-3">
                  {/* 2nd place */}
                  <div className="text-center">
                    <div className="h-14 w-14 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center mx-auto text-2xl mb-1">🥈</div>
                    <p className="text-xs font-semibold truncate w-16">{LEADERBOARD[1].name.split(" ")[0]}</p>
                    <p className="text-xs text-muted-foreground">{LEADERBOARD[1].deliveries}</p>
                  </div>
                  {/* 1st place */}
                  <div className="text-center -translate-y-3">
                    <div className="h-16 w-16 rounded-full bg-yellow-200 dark:bg-yellow-800/50 flex items-center justify-center mx-auto text-3xl mb-1">🏆</div>
                    <p className="text-xs font-bold truncate w-16">{LEADERBOARD[0].name.split(" ")[0]}</p>
                    <p className="text-xs text-muted-foreground">{LEADERBOARD[0].deliveries}</p>
                  </div>
                  {/* 3rd place */}
                  <div className="text-center">
                    <div className="h-14 w-14 rounded-full bg-orange-200 dark:bg-orange-900/30 flex items-center justify-center mx-auto text-2xl mb-1">🥉</div>
                    <p className="text-xs font-semibold truncate w-16">{LEADERBOARD[2].name.split(" ")[0]}</p>
                    <p className="text-xs text-muted-foreground">{LEADERBOARD[2].deliveries}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Full leaderboard list */}
            {LEADERBOARD.map(v => (
              <Card key={v.rank} className={`${v.rank === 1 ? "border-2 border-yellow-400 dark:border-yellow-600" : ""}`}>
                <CardContent className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <span className="text-xl w-8 text-center shrink-0">{v.badge}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold truncate">{v.name}</p>
                        <Badge variant="outline" className="text-xs shrink-0">{v.type}</Badge>
                      </div>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-muted-foreground">
                          <Truck className="h-3 w-3 inline mr-1" />{v.deliveries} deliveries
                        </span>
                        <span className="text-xs text-muted-foreground">
                          <Zap className="h-3 w-3 inline mr-1" />{v.meals} meals
                        </span>
                        <span className="text-xs text-yellow-600 font-medium">
                          ⭐ {v.rating}
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs text-muted-foreground">Rank</p>
                      <p className="text-lg font-bold">#{v.rank}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* Settings */}
          <TabsContent value="settings" className="mt-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Volunteer Settings</CardTitle>
                <CardDescription>Manage your preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { label: "Pickup Alerts", desc: "Notify me about nearby pickups" },
                  { label: "Route Notifications", desc: "Real-time delivery route updates" },
                  { label: "Weekly Summary", desc: "My delivery impact report" },
                ].map(({ label, desc }) => (
                  <div key={label} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div>
                      <p className="text-sm font-medium">{label}</p>
                      <p className="text-xs text-muted-foreground">{desc}</p>
                    </div>
                    <div className="h-5 w-9 rounded-full bg-[hsl(34,90%,42%)] relative cursor-pointer">
                      <div className="h-4 w-4 rounded-full bg-white absolute right-0.5 top-0.5" />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
