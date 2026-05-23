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
import { Switch } from "@/components/ui/switch";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BackButton } from "@/components/BackButton";
import { MobileNav } from "@/components/MobileNav";
import { apiRequest } from "@/lib/queryClient";
import {
  Building2, Mail, Phone, MapPin, Edit3, Save, X,
  Heart, Clock, ShieldCheck, Camera, Settings,
  Bell, Lock, Truck, TrendingUp, InboxIcon,
} from "lucide-react";

// ─── Mock Data ──────────────────────────────────────────────────────────────
const NGO_DONATION_HISTORY = [
  { id: 1, donor: "Spice Garden Restaurant", item: "Vegetable Curry",   qty: "20 kg",    date: "2025-01-15", status: "received" },
  { id: 2, donor: "Downtown Bakery",          item: "Bread & Pastries",  qty: "15 items", date: "2025-01-14", status: "received" },
  { id: 3, donor: "City Hotel Kitchen",       item: "Mixed Sandwiches",  qty: "50 pcs",   date: "2025-01-12", status: "received" },
  { id: 4, donor: "Home Donor – Priya S.",    item: "Dal & Rice",        qty: "8 kg",     date: "2025-01-10", status: "pending"  },
  { id: 5, donor: "Green Leaf Cafe",          item: "Salads & Wraps",    qty: "12 kg",    date: "2025-01-09", status: "received" },
];

const STATUS_COLORS: Record<string, string> = {
  received: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  pending:  "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
};

const STATUS_LABELS: Record<string, string> = {
  received: "Received",
  pending:  "Pending",
};

// ─── Types ──────────────────────────────────────────────────────────────────
interface NotifPrefs {
  donationAlerts: boolean;
  emergencyNotifs: boolean;
  pickupUpdates: boolean;
  weeklyDigest: boolean;
}

interface PickupPrefs {
  maxDistanceKm: string;
  preferredTime: string;
  acceptEmergency: boolean;
}

// ─── Component ──────────────────────────────────────────────────────────────
export default function NgoProfile() {
  const { user } = useAuth(true);
  const { toast } = useToast();

  const [isEditing, setIsEditing]           = useState(false);
  const [isSaving, setIsSaving]             = useState(false);
  const [isChangingPwd, setIsChangingPwd]   = useState(false);
  const [isSavingPwd, setIsSavingPwd]       = useState(false);

  const [form, setForm] = useState({
    name: "",
    organizationName: "",
    email: "",
    phone: "",
    address: "",
    bio: "",
    areasServed: "",
    registrationNumber: "",
    profileImage: "",
  });

  const [originalForm, setOriginalForm] = useState({ ...form });

  const [pwdForm, setPwdForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [notifPrefs, setNotifPrefs] = useState<NotifPrefs>({
    donationAlerts: true,
    emergencyNotifs: true,
    pickupUpdates: true,
    weeklyDigest: false,
  });

  const [pickupPref, setPickupPref] = useState<PickupPrefs>({
    maxDistanceKm: "10",
    preferredTime: "Morning",
    acceptEmergency: true,
  });

  // Populate form from user context
  useEffect(() => {
    if (user) {
      const loaded = {
        name: user.name ?? "",
        organizationName: user.organizationName ?? "",
        email: user.email ?? "",
        phone: (user as any).phone ?? "",
        address: (user as any).address ?? "",
        bio: (user as any).bio ?? "",
        areasServed: (user as any).areasServed ?? "",
        registrationNumber: user.registrationNumber ?? "",
        profileImage: (user as any).profileImage ?? "",
      };
      setForm(loaded);
      setOriginalForm(loaded);
    }
  }, [user]);

  // ── Handlers ────────────────────────────────────────────────────────────
  const handleEdit = () => {
    setOriginalForm({ ...form });
    setIsEditing(true);
  };

  const handleCancel = () => {
    setForm({ ...originalForm });
    setIsEditing(false);
  };

  const handleSave = async (showToast = true) => {
    if (!form.organizationName.trim()) {
      toast({ title: "Validation Error", description: "Organization name is required.", variant: "destructive" });
      return;
    }
    if (!form.name.trim()) {
      toast({ title: "Validation Error", description: "Contact person name is required.", variant: "destructive" });
      return;
    }
    setIsSaving(true);
    try {
      await apiRequest("PATCH", "/api/profile/update", {
        name: form.name,
        organizationName: form.organizationName,
        phone: form.phone,
        address: form.address,
        bio: form.bio,
        areasServed: form.areasServed,
        profileImage: form.profileImage,
      });
      setOriginalForm({ ...form });
      if (showToast) toast({ title: "Profile Updated!", description: "NGO profile saved successfully." });
      setIsEditing(false);
    } catch {
      toast({ title: "Save Failed", description: "Please try again.", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setForm(p => ({ ...p, profileImage: reader.result as string }));
    reader.readAsDataURL(file);
  };

  const handleChangePassword = async () => {
    if (!pwdForm.currentPassword || !pwdForm.newPassword) {
      toast({ title: "Validation Error", description: "All password fields are required.", variant: "destructive" });
      return;
    }
    if (pwdForm.newPassword.length < 6) {
      toast({ title: "Validation Error", description: "New password must be at least 6 characters.", variant: "destructive" });
      return;
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      toast({ title: "Validation Error", description: "New passwords do not match.", variant: "destructive" });
      return;
    }
    setIsSavingPwd(true);
    try {
      await apiRequest("PATCH", "/api/profile/change-password", {
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword,
      });
      toast({ title: "Password Changed!", description: "Your password has been updated." });
      setPwdForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setIsChangingPwd(false);
    } catch {
      toast({ title: "Failed", description: "Current password may be incorrect.", variant: "destructive" });
    } finally {
      setIsSavingPwd(false);
    }
  };

  const handleSaveNotifPrefs = () => {
    toast({ title: "Preferences Saved", description: "Notification settings updated." });
  };

  const handleSavePickupPrefs = () => {
    toast({ title: "Pickup Preferences Saved", description: "Your pickup settings have been updated." });
  };

  // ── Derived values ───────────────────────────────────────────────────────
  const orgName  = form.organizationName || form.name || "NGO";
  const initials = orgName.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2);

  const receivedCount = NGO_DONATION_HISTORY.filter(d => d.status === "received").length;
  const pendingCount  = NGO_DONATION_HISTORY.filter(d => d.status === "pending").length;
  const totalMeals    = receivedCount * 12; // estimated meals per donation
  const monthlySupport = NGO_DONATION_HISTORY.length;

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">

      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-border px-3 py-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BackButton fallbackPath="/dashboard" />
            <h1 className="font-serif font-bold text-base">NGO Profile</h1>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {!isEditing ? (
              <Button size="sm" onClick={handleEdit} className="h-8 text-xs">
                <Edit3 className="h-3 w-3 mr-1" /> Edit Profile
              </Button>
            ) : (
              <div className="flex gap-1">
                <Button size="sm" onClick={() => handleSave(true)} disabled={isSaving} className="h-8 text-xs">
                  <Save className="h-3 w-3 mr-1" /> {isSaving ? "Saving..." : "Save Changes"}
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

        {/* ── NGO Profile Card ─────────────────────────────────────────────── */}
        <Card className="border-2 border-primary/20">
          <CardContent className="pt-6">
            {/* Logo + Name Row */}
            <div className="flex items-start gap-4">
              <div className="relative shrink-0">
                <div className="h-20 w-20 rounded-xl bg-primary flex items-center justify-center overflow-hidden border-2 border-primary">
                  {form.profileImage ? (
                    <img src={form.profileImage} alt="NGO Logo" className="h-full w-full object-cover" />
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
                  <div className="space-y-2">
                    <div>
                      <Label className="text-xs text-muted-foreground">Organization Name *</Label>
                      <Input
                        value={form.organizationName}
                        onChange={e => setForm(p => ({ ...p, organizationName: e.target.value }))}
                        className="h-8 text-sm mt-1"
                        placeholder="NGO / Organization name"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Contact Person *</Label>
                      <Input
                        value={form.name}
                        onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                        className="h-8 text-sm mt-1"
                        placeholder="Contact person name"
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    <h2 className="text-xl font-bold leading-tight">{orgName}</h2>
                    {form.name && form.name !== form.organizationName && (
                      <p className="text-sm text-muted-foreground">Contact: {form.name}</p>
                    )}
                  </>
                )}
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <Badge className="bg-primary text-white text-xs">🏛️ NGO</Badge>
                  <Badge variant="outline" className="text-xs">
                    <ShieldCheck className="h-3 w-3 mr-1 text-green-500" /> Verified
                  </Badge>
                </div>
              </div>
            </div>

            {/* Registration Number */}
            <div className="mt-3 p-2 bg-muted rounded-lg">
              <p className="text-xs text-muted-foreground">Registration Number</p>
              {isEditing ? (
                <Input
                  value={form.registrationNumber}
                  onChange={e => setForm(p => ({ ...p, registrationNumber: e.target.value }))}
                  className="h-8 text-sm mt-1"
                  placeholder="e.g. NGO/2020/12345"
                />
              ) : (
                <p className="text-sm font-medium">{form.registrationNumber || "N/A"}</p>
              )}
            </div>

            {/* Contact Info */}
            <div className="mt-4 space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-muted-foreground">{form.email || user?.email}</span>
              </div>

              {isEditing ? (
                <>
                  <div>
                    <Label className="text-xs text-muted-foreground flex items-center gap-1">
                      <Phone className="h-3 w-3" /> Phone Number
                    </Label>
                    <Input
                      value={form.phone}
                      onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                      className="h-8 text-sm mt-1"
                      placeholder="+91 98765 43210"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> NGO Address
                    </Label>
                    <Input
                      value={form.address}
                      onChange={e => setForm(p => ({ ...p, address: e.target.value }))}
                      className="h-8 text-sm mt-1"
                      placeholder="Full address"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Areas Served</Label>
                    <Input
                      value={form.areasServed}
                      onChange={e => setForm(p => ({ ...p, areasServed: e.target.value }))}
                      className="h-8 text-sm mt-1"
                      placeholder="e.g. Sector 12, Block B, Downtown"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">About NGO</Label>
                    <Textarea
                      value={form.bio}
                      onChange={e => setForm(p => ({ ...p, bio: e.target.value }))}
                      className="text-sm mt-1 resize-none"
                      rows={3}
                      placeholder="Describe your NGO's mission and work..."
                    />
                  </div>
                </>
              ) : (
                <>
                  {form.phone    && <div className="flex items-center gap-2 text-sm"><Phone  className="h-4 w-4 text-muted-foreground shrink-0" /><span>{form.phone}</span></div>}
                  {form.address  && <div className="flex items-center gap-2 text-sm"><MapPin className="h-4 w-4 text-muted-foreground shrink-0" /><span>{form.address}</span></div>}
                  {form.areasServed && (
                    <div className="flex items-start gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                      <span><strong>Areas Served:</strong> {form.areasServed}</span>
                    </div>
                  )}
                  {form.bio && (
                    <p className="text-sm text-muted-foreground italic bg-muted p-2 rounded">"{form.bio}"</p>
                  )}
                  {!form.phone && !form.address && !form.bio && (
                    <p className="text-xs text-muted-foreground">Click Edit Profile to add contact info</p>
                  )}
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* ── NGO Stats (Role-Based) ──────────────────────────────────────── */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: InboxIcon,  label: "Donations Received",  value: String(receivedCount),  color: "text-green-600"   },
            { icon: Clock,      label: "Pending Pickups",      value: String(pendingCount),   color: "text-yellow-600"  },
            { icon: Heart,      label: "Total Meals Received", value: String(totalMeals),     color: "text-pink-500"    },
            { icon: TrendingUp, label: "Monthly Food Support", value: String(monthlySupport), color: "text-primary"     },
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

        {/* ── Tabs ──────────────────────────────────────────────────────────── */}
        <Tabs defaultValue="history">
          <TabsList className="w-full grid grid-cols-2 h-auto p-1">
            <TabsTrigger value="history" className="text-xs py-2">
              <Clock className="h-3 w-3 mr-1" /> Donations
            </TabsTrigger>
            <TabsTrigger value="settings" className="text-xs py-2">
              <Settings className="h-3 w-3 mr-1" /> Settings
            </TabsTrigger>
          </TabsList>

          {/* Donation History Tab */}
          <TabsContent value="history" className="mt-3 space-y-2">
            <h3 className="text-sm font-semibold px-1">Donation History</h3>
            {NGO_DONATION_HISTORY.map(d => (
              <Card key={d.id}>
                <CardContent className="py-3 px-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{d.item}</p>
                      <p className="text-xs text-muted-foreground">{d.donor} • {d.qty}</p>
                      <p className="text-xs text-muted-foreground">{d.date}</p>
                    </div>
                    <Badge className={`text-xs ${STATUS_COLORS[d.status] ?? ""}`}>
                      {STATUS_LABELS[d.status] ?? d.status}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="mt-3 space-y-4">

            {/* Contact Information */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-primary" /> Contact Information
                </CardTitle>
                <CardDescription className="text-xs">Update your NGO's contact details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label className="text-xs text-muted-foreground">Organization Name</Label>
                  <Input
                    value={form.organizationName}
                    onChange={e => setForm(p => ({ ...p, organizationName: e.target.value }))}
                    className="h-8 text-sm mt-1"
                    placeholder="NGO / Organization name"
                  />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Contact Person</Label>
                  <Input
                    value={form.name}
                    onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                    className="h-8 text-sm mt-1"
                    placeholder="Contact person name"
                  />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Phone Number</Label>
                  <Input
                    value={form.phone}
                    onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                    className="h-8 text-sm mt-1"
                    placeholder="+91 98765 43210"
                  />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Address</Label>
                  <Input
                    value={form.address}
                    onChange={e => setForm(p => ({ ...p, address: e.target.value }))}
                    className="h-8 text-sm mt-1"
                    placeholder="Full address"
                  />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">About NGO</Label>
                  <Textarea
                    value={form.bio}
                    onChange={e => setForm(p => ({ ...p, bio: e.target.value }))}
                    className="text-sm mt-1 resize-none"
                    rows={3}
                    placeholder="Describe your NGO's mission..."
                  />
                </div>
                <Button size="sm" className="w-full text-xs" onClick={() => handleSave(true)} disabled={isSaving}>
                  <Save className="h-3 w-3 mr-1" /> {isSaving ? "Saving..." : "Save Contact Info"}
                </Button>
              </CardContent>
            </Card>

            {/* Profile Image */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Camera className="h-4 w-4 text-primary" /> Profile Image
                </CardTitle>
                <CardDescription className="text-xs">Update your NGO logo or profile photo</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-xl bg-primary flex items-center justify-center overflow-hidden border-2 border-primary shrink-0">
                    {form.profileImage ? (
                      <img src={form.profileImage} alt="NGO Logo" className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-white font-bold text-xl">{initials}</span>
                    )}
                  </div>
                  <label className="flex-1 cursor-pointer">
                    <div className="flex items-center justify-center gap-1 h-8 border border-input rounded-md text-xs hover:bg-accent transition-colors px-3">
                      <Camera className="h-3 w-3" /> Upload New Image
                    </div>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                </div>
                {form.profileImage && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs text-destructive w-full"
                    onClick={() => setForm(p => ({ ...p, profileImage: "" }))}
                  >
                    <X className="h-3 w-3 mr-1" /> Remove Image
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Change Password */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Lock className="h-4 w-4 text-primary" /> Change Password
                </CardTitle>
                <CardDescription className="text-xs">Update your account password</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {!isChangingPwd ? (
                  <Button variant="outline" size="sm" className="w-full text-xs" onClick={() => setIsChangingPwd(true)}>
                    <Lock className="h-3 w-3 mr-1" /> Change Password
                  </Button>
                ) : (
                  <>
                    <div>
                      <Label className="text-xs text-muted-foreground">Current Password</Label>
                      <Input
                        type="password"
                        value={pwdForm.currentPassword}
                        onChange={e => setPwdForm(p => ({ ...p, currentPassword: e.target.value }))}
                        className="h-8 text-sm mt-1"
                        placeholder="Enter current password"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">New Password</Label>
                      <Input
                        type="password"
                        value={pwdForm.newPassword}
                        onChange={e => setPwdForm(p => ({ ...p, newPassword: e.target.value }))}
                        className="h-8 text-sm mt-1"
                        placeholder="Min 6 characters"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Confirm New Password</Label>
                      <Input
                        type="password"
                        value={pwdForm.confirmPassword}
                        onChange={e => setPwdForm(p => ({ ...p, confirmPassword: e.target.value }))}
                        className="h-8 text-sm mt-1"
                        placeholder="Repeat new password"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" className="flex-1 text-xs" onClick={handleChangePassword} disabled={isSavingPwd}>
                        {isSavingPwd ? "Saving..." : "Update Password"}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-xs"
                        onClick={() => {
                          setIsChangingPwd(false);
                          setPwdForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Pickup Preferences */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Truck className="h-4 w-4 text-primary" /> Pickup Preferences
                </CardTitle>
                <CardDescription className="text-xs">Set your donation pickup preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label className="text-xs text-muted-foreground">Max Distance (km)</Label>
                  <Input
                    type="number"
                    value={pickupPref.maxDistanceKm}
                    onChange={e => setPickupPref(p => ({ ...p, maxDistanceKm: e.target.value }))}
                    className="h-8 text-sm mt-1"
                    placeholder="e.g. 10"
                    min="1"
                    max="100"
                  />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Preferred Pickup Time</Label>
                  <select
                    value={pickupPref.preferredTime}
                    onChange={e => setPickupPref(p => ({ ...p, preferredTime: e.target.value }))}
                    className="w-full h-8 text-sm mt-1 rounded-md border border-input bg-background px-2 py-1"
                  >
                    <option value="Morning">Morning (6am – 12pm)</option>
                    <option value="Afternoon">Afternoon (12pm – 5pm)</option>
                    <option value="Evening">Evening (5pm – 9pm)</option>
                    <option value="Anytime">Anytime</option>
                  </select>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Accept Emergency Donations</p>
                    <p className="text-xs text-muted-foreground">Receive urgent food alerts</p>
                  </div>
                  <Switch
                    checked={pickupPref.acceptEmergency}
                    onCheckedChange={v => setPickupPref(p => ({ ...p, acceptEmergency: v }))}
                  />
                </div>
                <Button size="sm" className="w-full text-xs" onClick={handleSavePickupPrefs}>
                  <Save className="h-3 w-3 mr-1" /> Save Pickup Preferences
                </Button>
              </CardContent>
            </Card>

            {/* Notification Preferences */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Bell className="h-4 w-4 text-primary" /> Notification Preferences
                </CardTitle>
                <CardDescription className="text-xs">Manage what alerts you receive</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {([
                  { key: "donationAlerts",  label: "Donation Alerts",         desc: "Get notified when new donations are available" },
                  { key: "emergencyNotifs", label: "Emergency Notifications",  desc: "Receive critical food alerts instantly" },
                  { key: "pickupUpdates",   label: "Pickup Updates",           desc: "Track volunteer pickup status changes" },
                  { key: "weeklyDigest",    label: "Weekly Digest",            desc: "Summary of weekly donations and activity" },
                ] as const).map(({ key, label, desc }) => (
                  <div key={key} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div>
                      <p className="text-sm font-medium">{label}</p>
                      <p className="text-xs text-muted-foreground">{desc}</p>
                    </div>
                    <Switch
                      checked={notifPrefs[key]}
                      onCheckedChange={v => setNotifPrefs(p => ({ ...p, [key]: v }))}
                    />
                  </div>
                ))}
                <Button size="sm" className="w-full text-xs" onClick={handleSaveNotifPrefs}>
                  <Save className="h-3 w-3 mr-1" /> Save Notification Preferences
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
