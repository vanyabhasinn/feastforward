import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BackButton } from "@/components/BackButton";
import { MobileNav } from "@/components/MobileNav";
import { apiRequest } from "@/lib/queryClient";
import {
  User, Mail, Phone, MapPin, Edit3, Save, X,
  Package, Leaf, Star, TrendingUp, Clock, CheckCircle2,
  BarChart2, Camera,
} from "lucide-react";

const DONATION_HISTORY = [
  { id: 1, title: "Vegetable Curry & Rice", date: "2025-01-15", qty: "20 servings", status: "delivered" },
  { id: 2, title: "Fresh Bread & Pastries", date: "2025-01-12", qty: "15 items", status: "delivered" },
  { id: 3, title: "Pizza Slices", date: "2025-01-09", qty: "30 slices", status: "delivered" },
  { id: 4, title: "Mixed Sandwiches", date: "2025-01-05", qty: "25 pcs", status: "expired" },
];

const MONTHLY_DATA = [
  { month: "Aug", meals: 40 },
  { month: "Sep", meals: 55 },
  { month: "Oct", meals: 72 },
  { month: "Nov", meals: 60 },
  { month: "Dec", meals: 88 },
  { month: "Jan", meals: 94 },
];

const STATUS_COLORS: Record<string, string> = {
  delivered: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  expired: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
};

export default function DonorProfile() {
  const { user } = useAuth(true);
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    bio: "",
    organizationName: "",
    profileImage: "",
  });

  // Load user data into form when available
  useEffect(() => {
    if (user) {
      setForm({
        name: user.name ?? "",
        phone: (user as any).phone ?? "",
        address: (user as any).address ?? "",
        bio: (user as any).bio ?? "",
        organizationName: user.organizationName ?? "",
        profileImage: (user as any).profileImage ?? "",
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
      toast({ title: "Profile updated!", description: "Your changes have been saved." });
      setIsEditing(false);
    } catch (err) {
      toast({ title: "Save failed", description: "Please try again.", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm(prev => ({ ...prev, profileImage: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const isRestaurant = user?.donorType === "restaurant";
  const displayName = isRestaurant ? (form.organizationName || form.name) : form.name;
  const initials = displayName.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) || "D";

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-border px-3 py-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BackButton fallbackPath="/donor-dashboard" />
            <h1 className="font-serif font-bold text-base">My Profile</h1>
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
        <Card className="border-2 border-[hsl(340,70%,75%)]/30">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              {/* Avatar */}
              <div className="relative shrink-0">
                <div className="h-20 w-20 rounded-full bg-[hsl(340,70%,75%)] flex items-center justify-center overflow-hidden border-2 border-[hsl(340,70%,75%)]">
                  {form.profileImage ? (
                    <img src={form.profileImage} alt="Profile" className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-gray-800 font-bold text-2xl">{initials}</span>
                  )}
                </div>
                {isEditing && (
                  <label className="absolute -bottom-1 -right-1 bg-foreground text-background rounded-full p-1 cursor-pointer hover:bg-foreground/80 transition-colors">
                    <Camera className="h-3 w-3" />
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                {isEditing ? (
                  <div className="space-y-2">
                    {isRestaurant && (
                      <div>
                        <Label className="text-xs text-muted-foreground">Restaurant Name</Label>
                        <Input
                          value={form.organizationName}
                          onChange={e => setForm(p => ({ ...p, organizationName: e.target.value }))}
                          className="h-8 text-sm mt-1"
                          placeholder="Restaurant name"
                        />
                      </div>
                    )}
                    <div>
                      <Label className="text-xs text-muted-foreground">Full Name</Label>
                      <Input
                        value={form.name}
                        onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                        className="h-8 text-sm mt-1"
                        placeholder="Your name"
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    <h2 className="text-xl font-bold leading-tight truncate">{displayName || "Donor"}</h2>
                    {isRestaurant && form.name && (
                      <p className="text-sm text-muted-foreground">Contact: {form.name}</p>
                    )}
                  </>
                )}
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <Badge className="bg-[hsl(340,70%,75%)] text-gray-800 text-xs">
                    {isRestaurant ? "🍽️ Restaurant" : "🏠 Home Donor"}
                  </Badge>
                  <Badge variant="outline" className="text-xs">⭐ 4.9 Rating</Badge>
                </div>
              </div>
            </div>

            {/* Contact fields */}
            <div className="mt-4 space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-muted-foreground truncate">{user?.email}</span>
              </div>

              {isEditing ? (
                <>
                  <div>
                    <Label className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="h-3 w-3" /> Phone</Label>
                    <Input
                      value={form.phone}
                      onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                      className="h-8 text-sm mt-1"
                      placeholder="+91 98765 43210"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" /> Address</Label>
                    <Input
                      value={form.address}
                      onChange={e => setForm(p => ({ ...p, address: e.target.value }))}
                      className="h-8 text-sm mt-1"
                      placeholder="Your address"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">About / Bio</Label>
                    <Textarea
                      value={form.bio}
                      onChange={e => setForm(p => ({ ...p, bio: e.target.value }))}
                      className="text-sm mt-1 resize-none"
                      rows={2}
                      placeholder="Tell us about yourself..."
                    />
                  </div>
                </>
              ) : (
                <>
                  {form.phone && (
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span>{form.phone}</span>
                    </div>
                  )}
                  {form.address && (
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span>{form.address}</span>
                    </div>
                  )}
                  {form.bio && (
                    <p className="text-sm text-muted-foreground italic">"{form.bio}"</p>
                  )}
                  {!form.phone && !form.address && !form.bio && (
                    <p className="text-xs text-muted-foreground">Click Edit Profile to add contact info</p>
                  )}
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: Package, label: "Total Donations", value: "124", color: "text-[hsl(340,70%,60%)]" },
            { icon: User, label: "Meals Shared", value: "2,480", color: "text-indigo-500" },
            { icon: Leaf, label: "CO₂ Saved", value: "450 kg", color: "text-green-500" },
            { icon: Star, label: "Rating", value: "4.9 / 5", color: "text-yellow-500" },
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
        <Tabs defaultValue="history">
          <TabsList className="w-full grid grid-cols-3 h-auto p-1">
            <TabsTrigger value="history" className="text-xs py-2">
              <Clock className="h-3 w-3 mr-1" />History
            </TabsTrigger>
            <TabsTrigger value="analytics" className="text-xs py-2">
              <BarChart2 className="h-3 w-3 mr-1" />Analytics
            </TabsTrigger>
            <TabsTrigger value="settings" className="text-xs py-2">
              <Edit3 className="h-3 w-3 mr-1" />Settings
            </TabsTrigger>
          </TabsList>

          {/* Donation History */}
          <TabsContent value="history" className="mt-3 space-y-2">
            <h3 className="text-sm font-semibold px-1">Recent Donations</h3>
            {DONATION_HISTORY.map(d => (
              <Card key={d.id}>
                <CardContent className="py-3 px-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{d.title}</p>
                    <p className="text-xs text-muted-foreground">{d.date} • {d.qty}</p>
                  </div>
                  <Badge className={`text-xs ${STATUS_COLORS[d.status]}`}>
                    {d.status}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* Analytics */}
          <TabsContent value="analytics" className="mt-3 space-y-3">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />Monthly Meals Shared
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-end gap-1 h-28">
                  {MONTHLY_DATA.map(({ month, meals }) => {
                    const maxMeals = Math.max(...MONTHLY_DATA.map(d => d.meals));
                    const height = Math.round((meals / maxMeals) * 100);
                    return (
                      <div key={month} className="flex-1 flex flex-col items-center gap-1">
                        <span className="text-xs font-semibold text-[hsl(340,70%,60%)]">{meals}</span>
                        <div
                          className="w-full rounded-t bg-[hsl(340,70%,75%)]"
                          style={{ height: `${height}%` }}
                        />
                        <span className="text-xs text-muted-foreground">{month}</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
            <div className="grid grid-cols-2 gap-3">
              <Card>
                <CardContent className="pt-4 pb-3 px-4">
                  <p className="text-xl font-bold text-green-600">94%</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Pickup Success Rate</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4 pb-3 px-4">
                  <p className="text-xl font-bold text-indigo-600">18 min</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Avg Pickup Time</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Settings */}
          <TabsContent value="settings" className="mt-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Account Settings</CardTitle>
                <CardDescription>Manage your account preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { label: "Email Notifications", desc: "Receive pickup alerts via email" },
                  { label: "WhatsApp Alerts", desc: "Get messages when food is picked up" },
                  { label: "Weekly Report", desc: "Summary of your donation impact" },
                ].map(({ label, desc }) => (
                  <div key={label} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div>
                      <p className="text-sm font-medium">{label}</p>
                      <p className="text-xs text-muted-foreground">{desc}</p>
                    </div>
                    <div className="h-5 w-9 rounded-full bg-primary relative cursor-pointer">
                      <div className="h-4 w-4 rounded-full bg-white absolute right-0.5 top-0.5" />
                    </div>
                  </div>
                ))}
                <Button variant="destructive" size="sm" className="w-full mt-2 text-xs">
                  Delete Account
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <MobileNav />
    </div>
  );
}
