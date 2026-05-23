import { useState, useEffect } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Home, PlusCircle, History, Calendar, MapPin, Package,
  ArrowLeft, Clock, Wifi, BarChart2, Users, Leaf, Star,
  Zap, AlertTriangle, CheckCircle2, TrendingUp,
  User, Camera, Save, X, Mail, Phone, Edit3, Settings, Trash2,
} from "lucide-react";
import { Link } from "wouter";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
  AreaChart, Area,
} from "recharts";
import type { Donation, FoodCategory } from "@shared/schema";

type TabType = "dashboard" | "post" | "track" | "analytics" | "profile";

const FOOD_CATEGORY_LABELS: Record<string, string> = {
  freshly_cooked: "Freshly Cooked",
  packed_food: "Packed Food",
  refrigerated: "Refrigerated",
};

const EXPIRY_HOURS: Record<string, number> = {
  freshly_cooked: 4,
  packed_food: 24,
  refrigerated: 48,
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending Pickup",
  volunteer_accepted: "Volunteer Accepted",
  picked_up: "Food Picked Up",
  delivered: "Delivered",
  expired: "Expired",
};

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  volunteer_accepted: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  picked_up: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  delivered: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  expired: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
};

// Priority level styles
const PRIORITY_STYLES: Record<string, { bg: string; text: string; border: string; label: string }> = {
  high: {
    bg: "bg-red-50 dark:bg-red-950/30",
    text: "text-red-700 dark:text-red-400",
    border: "border-red-300 dark:border-red-700",
    label: "HIGH PRIORITY",
  },
  medium: {
    bg: "bg-amber-50 dark:bg-amber-950/30",
    text: "text-amber-700 dark:text-amber-400",
    border: "border-amber-300 dark:border-amber-700",
    label: "MEDIUM PRIORITY",
  },
  low: {
    bg: "bg-green-50 dark:bg-green-950/30",
    text: "text-green-700 dark:text-green-400",
    border: "border-green-300 dark:border-green-700",
    label: "LOW PRIORITY",
  },
};

const BRAND = "hsl(340,70%,75%)";
const CHART_COLORS = [BRAND, "#6366f1", "#22c55e", "#f59e0b", "#ef4444"];

const MONTHLY_DONATIONS = [
  { month: "Jul", donations: 3 },
  { month: "Aug", donations: 5 },
  { month: "Sep", donations: 4 },
  { month: "Oct", donations: 7 },
  { month: "Nov", donations: 9 },
  { month: "Dec", donations: 6 },
];
const MEAL_DISTRIBUTION = [
  { name: "Freshly Cooked", value: 45 },
  { name: "Packed Food", value: 30 },
  { name: "Refrigerated", value: 25 },
];
const WASTE_TREND = [
  { month: "Jul", kg: 6 },
  { month: "Aug", kg: 10 },
  { month: "Sep", kg: 8 },
  { month: "Oct", kg: 14 },
  { month: "Nov", kg: 18 },
  { month: "Dec", kg: 12 },
];

function ExpiryBadge({ category }: { category: string }) {
  const hours = EXPIRY_HOURS[category] ?? 4;
  const safeUntil = new Date(Date.now() + hours * 3600 * 1000);
  return (
    <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg">
      <Clock className="h-4 w-4 text-amber-600 shrink-0" />
      <div>
        <p className="text-sm font-semibold text-amber-800 dark:text-amber-400">Safe for {hours} hours</p>
        <p className="text-xs text-amber-700 dark:text-amber-500">
          Consume before {safeUntil.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })},{" "}
          {safeUntil.toLocaleDateString()}
        </p>
      </div>
    </div>
  );
}

// ── Recommendation Badge Component ──────────────────────────────
function RecommendationBadge({ label, score }: { label?: string | null; score?: number | null }) {
  if (!label) return null;
  if (label === "Recommended for Immediate Pickup") {
    return (
      <div className="flex items-center gap-2 p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-300 dark:border-rose-700 rounded-lg">
        <Zap className="h-4 w-4 text-rose-600 shrink-0" />
        <div className="flex-1">
          <p className="text-sm font-bold text-rose-700 dark:text-rose-400">⚡ {label}</p>
          <p className="text-xs text-rose-600 dark:text-rose-500">AI Score: {score}/100 — Urgent action needed</p>
        </div>
      </div>
    );
  }
  if (label === "Standard Priority Donation") {
    return (
      <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-300 dark:border-blue-700 rounded-lg">
        <TrendingUp className="h-4 w-4 text-blue-600 shrink-0" />
        <div className="flex-1">
          <p className="text-sm font-semibold text-blue-700 dark:text-blue-400">📊 {label}</p>
          <p className="text-xs text-blue-600 dark:text-blue-500">AI Score: {score}/100 — Pickup recommended</p>
        </div>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-950/30 border border-green-300 dark:border-green-700 rounded-lg">
      <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
      <div className="flex-1">
        <p className="text-sm font-semibold text-green-700 dark:text-green-400">📅 {label}</p>
        <p className="text-xs text-green-600 dark:text-green-500">AI Score: {score}/100 — Can be scheduled</p>
      </div>
    </div>
  );
}

// ── Priority Badge Component ─────────────────────────────────────
function PriorityBadge({ level, score }: { level?: string | null; score?: number | null }) {
  if (!level) return null;
  const style = PRIORITY_STYLES[level] ?? PRIORITY_STYLES.low;
  return (
    <div className={`flex items-center justify-between p-2 rounded-lg border ${style.bg} ${style.border}`}>
      <div className="flex items-center gap-2">
        <AlertTriangle className={`h-4 w-4 ${style.text}`} />
        <span className={`text-xs font-bold ${style.text}`}>{style.label}</span>
      </div>
      <span className={`text-xs font-semibold ${style.text}`}>Score: {score}/100</span>
    </div>
  );
}

// ── Sample/Demo Donations for Home Dashboard ──
const DEMO_DONATIONS = [
  { name: "Assorted Sandwiches", qty: "30 pieces", status: "Completed", statusStyle: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400", date: "Today, 10:30 AM", emoji: "🥪" },
  { name: "Basmati Rice Meals", qty: "50 servings", status: "Picked Up", statusStyle: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400", date: "Yesterday, 6:00 PM", emoji: "🍚" },
  { name: "Whole Wheat Bread", qty: "20 packs", status: "Active", statusStyle: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400", date: "May 17, 2:00 PM", emoji: "🍞" },
  { name: "Packed Lunch Boxes", qty: "15 boxes", status: "Completed", statusStyle: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400", date: "May 16, 1:00 PM", emoji: "📦" },
];

export default function DonorDashboard() {
  const [activeTab, setActiveTab] = useState<TabType>("dashboard");
  const [donations, setDonations] = useState<Donation[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [lastCreated, setLastCreated] = useState<Donation | null>(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [formData, setFormData] = useState({
    foodType: "",
    foodCategory: "",
    simpleFoodType: "",
    quantityNumber: "",
    quantity: "",
    location: "",
    description: "",
  });

  // ── Delete state ──
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchDonations = async () => {
    try {
      const res = await fetch("/api/donations/my");
      if (res.ok) setDonations(await res.json());
    } catch (_) {}
  };

  useState(() => { fetchDonations(); });

  useWebSocket((event, data: any) => {
    if (event === "connected") setWsConnected(true);
    if (event === "donation_status_updated")
      setDonations((prev) => prev.map((d) => d.id === data.donationId ? { ...d, status: data.status } : d));
    if (event === "donation_created") fetchDonations();
    if (event === "donation_deleted")
      setDonations((prev) => prev.filter((d) => d.id !== data.donationId));
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.foodCategory) return;
    setIsSubmitting(true);
    try {
      const payload = {
        foodType: formData.foodType,
        foodCategory: formData.foodCategory,
        simpleFoodType: formData.simpleFoodType || undefined,
        quantityNumber: formData.quantityNumber ? parseInt(formData.quantityNumber) : undefined,
        quantity: formData.quantity,
        location: formData.location,
        description: formData.description,
      };
      const res = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const created: Donation = await res.json();
        setLastCreated(created);
        setSubmitSuccess(true);
        setFormData({ foodType: "", foodCategory: "", simpleFoodType: "", quantityNumber: "", quantity: "", location: "", description: "" });
        fetchDonations();
        setTimeout(() => { setSubmitSuccess(false); setActiveTab("track"); }, 3000);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Delete handler ──
  const handleDeleteConfirm = async () => {
    if (!deleteConfirmId) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/donations/${deleteConfirmId}`, { method: "DELETE" });
      if (res.ok) {
        setDonations((prev) => prev.filter((d) => d.id !== deleteConfirmId));
        toast({ title: "Donation deleted", description: "The donation has been removed successfully." });
      } else {
        const err = await res.json();
        toast({ title: "Delete failed", description: err.error ?? "Could not delete donation.", variant: "destructive" });
      }
    } catch {
      toast({ title: "Delete failed", description: "Network error. Please try again.", variant: "destructive" });
    } finally {
      setIsDeleting(false);
      setDeleteConfirmId(null);
    }
  };

  const { user } = useAuth(true);
  const { toast } = useToast();

  // ── Profile state ──
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: "", phone: "", address: "", bio: "", organizationName: "", profileImage: "",
  });
  const [originalProfileForm, setOriginalProfileForm] = useState({ ...profileForm });
  const [activeSettingsSection, setActiveSettingsSection] = useState<string | null>(null);
  const [passwordForm, setPasswordForm] = useState({ current: "", next: "", confirm: "" });
  const [notifications, setNotifications] = useState({ email: true, whatsapp: true, weeklyReport: false });

  useEffect(() => {
    if (user) {
      const loaded = {
        name: user.name ?? "",
        phone: (user as any).phone ?? "",
        address: (user as any).address ?? "",
        bio: (user as any).bio ?? "",
        organizationName: user.organizationName ?? "",
        profileImage: (user as any).profileImage ?? "",
      };
      setProfileForm(loaded);
      setOriginalProfileForm(loaded);
    }
  }, [user]);

  const handleProfileEdit = () => { setOriginalProfileForm({ ...profileForm }); setIsEditing(true); };
  const handleProfileCancel = () => { setProfileForm({ ...originalProfileForm }); setIsEditing(false); };

  const handleProfileSave = async () => {
    if (!profileForm.name.trim()) {
      toast({ title: "Validation Error", description: "Name cannot be empty.", variant: "destructive" });
      return;
    }
    setIsSaving(true);
    try {
      const res = await fetch("/api/donor/profile/update", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileForm),
      });
      if (!res.ok) throw new Error();
      toast({ title: "Profile updated!", description: "Your changes have been saved." });
      setIsEditing(false);
    } catch {
      toast({ title: "Save failed", description: "Please try again.", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setProfileForm(p => ({ ...p, profileImage: reader.result as string }));
    reader.readAsDataURL(file);
  };

  const handlePasswordChange = async () => {
    if (!passwordForm.current || !passwordForm.next) {
      toast({ title: "Error", description: "Please fill all fields.", variant: "destructive" });
      return;
    }
    if (passwordForm.next !== passwordForm.confirm) {
      toast({ title: "Error", description: "New passwords do not match.", variant: "destructive" });
      return;
    }
    if (passwordForm.next.length < 6) {
      toast({ title: "Error", description: "Password must be at least 6 characters.", variant: "destructive" });
      return;
    }
    try {
      const res = await fetch("/api/profile/change-password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: passwordForm.current, newPassword: passwordForm.next }),
      });
      if (!res.ok) throw new Error();
      toast({ title: "Password changed!", description: "Your password has been updated." });
      setPasswordForm({ current: "", next: "", confirm: "" });
      setActiveSettingsSection(null);
    } catch {
      toast({ title: "Failed", description: "Current password may be incorrect.", variant: "destructive" });
    }
  };

  const PROFILE_DONATION_HISTORY = [
    { id: 1, title: "Vegetable Curry & Rice", date: "2025-01-15", qty: "20 servings", status: "delivered" },
    { id: 2, title: "Fresh Bread & Pastries", date: "2025-01-12", qty: "15 items", status: "delivered" },
    { id: 3, title: "Pizza Slices", date: "2025-01-09", qty: "30 slices", status: "delivered" },
    { id: 4, title: "Mixed Sandwiches", date: "2025-01-05", qty: "25 pcs", status: "expired" },
  ];

  const MONTHLY_MEALS = [
    { month: "Aug", meals: 40 }, { month: "Sep", meals: 55 }, { month: "Oct", meals: 72 },
    { month: "Nov", meals: 60 }, { month: "Dec", meals: 88 }, { month: "Jan", meals: 94 },
  ];

  const STATUS_COLORS_PROFILE: Record<string, string> = {
    delivered: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    expired: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  };

  const isRestaurant = user?.donorType === "restaurant";
  const displayName = isRestaurant ? (profileForm.organizationName || profileForm.name) : profileForm.name;
  const initials = displayName.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2) || "D";

  const activeDonations = donations.filter((d) => !["delivered", "expired"].includes(d.status));
  const completedDonations = donations.filter((d) => d.status === "delivered");
  const peopleFed = completedDonations.length * 3;
  const wasteReduced = completedDonations.length * 2;
  const score = donations.length > 0 ? Math.min(100, Math.round((completedDonations.length / donations.length) * 100)) : 0;

  const highPriority = activeDonations.filter((d) => d.priorityLevel === "high");
  const TABS: { id: TabType; label: string; Icon: any }[] = [
    { id: "dashboard", label: "Home", Icon: Home },
    { id: "post", label: "Post", Icon: PlusCircle },
    { id: "track", label: "Track", Icon: History },
    { id: "analytics", label: "Analytics", Icon: BarChart2 },
    { id: "profile", label: "Profile", Icon: User },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-border px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link href="/"><Button variant="ghost" size="icon"><ArrowLeft className="h-5 w-5" /></Button></Link>
            <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-[hsl(340,70%,70%)] to-[hsl(340,80%,55%)] flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-lg">🌱</span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">FeastForward</h1>
              <p className="text-xs text-muted-foreground">Donor Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {wsConnected && <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 dark:bg-green-950/30 px-2 py-1 rounded-full border border-green-200 dark:border-green-800"><Wifi className="h-3 w-3" />Live</span>}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 py-6 overflow-y-auto">

        {/* ── Dashboard ── */}
        {activeTab === "dashboard" && (
          <div className="space-y-5">

            {/* Welcome Hero Banner */}
            <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[hsl(340,70%,60%)] via-[hsl(340,65%,68%)] to-[hsl(20,80%,65%)] p-5 shadow-lg">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-8 translate-x-8" />
              <div className="absolute bottom-0 left-0 w-20 h-20 bg-white/10 rounded-full translate-y-6 -translate-x-4" />
              <div className="relative flex items-start justify-between gap-3">
                <div className="flex-1">
                  <p className="text-white/80 text-sm font-medium mb-0.5">Welcome back 👋</p>
                  <h2 className="text-white text-xl font-bold leading-tight">{displayName || "Donor"}</h2>
                  <p className="text-white/85 text-xs mt-2 leading-relaxed">Thank you for helping reduce food waste 🌱<br/>Your generosity feeds communities.</p>
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <div className="h-14 w-14 rounded-full bg-white/20 backdrop-blur-sm border-2 border-white/40 flex items-center justify-center overflow-hidden shadow-md">
                    {profileForm.profileImage ? (
                      <img src={profileForm.profileImage} alt="Profile" className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-white font-bold text-xl">{initials || "D"}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 bg-white/20 backdrop-blur-sm border border-white/30 rounded-full px-2 py-0.5">
                    <Star className="h-3 w-3 text-yellow-200 fill-yellow-200" />
                    <span className="text-white text-xs font-semibold">Gold Donor</span>
                  </div>
                </div>
              </div>
              {/* Streak badge */}
              <div className="relative mt-3 flex items-center gap-2">
                <div className="flex items-center gap-1.5 bg-white/20 backdrop-blur-sm rounded-full px-3 py-1.5 border border-white/30">
                  <Zap className="h-3.5 w-3.5 text-yellow-200" />
                  <span className="text-white text-xs font-semibold">7-day donation streak 🔥</span>
                </div>
              </div>
            </div>

            {/* High Priority Alert */}
            {highPriority.length > 0 && (
              <div className="flex items-start gap-3 p-3.5 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-xl shadow-sm">
                <div className="h-8 w-8 rounded-full bg-red-100 dark:bg-red-900/50 flex items-center justify-center shrink-0">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                </div>
                <div>
                  <p className="text-sm font-bold text-red-700 dark:text-red-400">
                    {highPriority.length} donation{highPriority.length > 1 ? "s" : ""} need urgent pickup!
                  </p>
                  <p className="text-xs text-red-600 dark:text-red-500 mt-0.5">Cooked food expiring soon — contact NGO immediately</p>
                </div>
              </div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  icon: Package, label: "Total Donations",
                  value: donations.length || 24,
                  color: "text-[hsl(340,70%,55%)]", bg: "from-[hsl(340,70%,97%)] to-[hsl(340,70%,93%)] dark:from-[hsl(340,40%,12%)] dark:to-[hsl(340,40%,10%)]",
                  border: "border-[hsl(340,70%,85%)] dark:border-[hsl(340,40%,25%)]", accent: "bg-[hsl(340,70%,75%)]",
                },
                {
                  icon: TrendingUp, label: "Active Posts",
                  value: activeDonations.length || 5,
                  color: "text-indigo-600 dark:text-indigo-400", bg: "from-indigo-50 to-indigo-100/60 dark:from-indigo-950/30 dark:to-indigo-950/20",
                  border: "border-indigo-200 dark:border-indigo-800", accent: "bg-indigo-400",
                },
                {
                  icon: Users, label: "People Helped",
                  value: peopleFed || 180,
                  color: "text-amber-600 dark:text-amber-400", bg: "from-amber-50 to-amber-100/60 dark:from-amber-950/30 dark:to-amber-950/20",
                  border: "border-amber-200 dark:border-amber-800", accent: "bg-amber-400",
                },
                {
                  icon: Star, label: "Success Rate",
                  value: `${score || 92}%`,
                  color: "text-green-600 dark:text-green-400", bg: "from-green-50 to-green-100/60 dark:from-green-950/30 dark:to-green-950/20",
                  border: "border-green-200 dark:border-green-800", accent: "bg-green-400",
                },
              ].map(({ icon: Icon, label, value, color, bg, border, accent }) => (
                <div key={label} className={`rounded-xl border ${border} bg-gradient-to-br ${bg} p-4 shadow-sm`}>
                  <div className={`h-8 w-8 rounded-lg ${accent} flex items-center justify-center mb-2 shadow-sm`}>
                    <Icon className="h-4 w-4 text-white" />
                  </div>
                  <p className={`text-2xl font-bold ${color}`}>{value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 font-medium">{label}</p>
                </div>
              ))}
            </div>

            {/* Quick Action Buttons */}
            <div>
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Quick Actions</h3>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: "Create Donation", icon: PlusCircle, tab: "post" as TabType, color: "bg-gradient-to-br from-[hsl(340,70%,60%)] to-[hsl(340,80%,50%)]", desc: "Post food" },
                  { label: "Track Donations", icon: History, tab: "track" as TabType, color: "bg-gradient-to-br from-indigo-500 to-indigo-600", desc: "Monitor" },
                  { label: "View Profile", icon: User, tab: "profile" as TabType, color: "bg-gradient-to-br from-amber-500 to-amber-600", desc: "My info" },
                ].map(({ label, icon: Icon, tab, color, desc }) => (
                  <button
                    key={label}
                    onClick={() => setActiveTab(tab)}
                    className="flex flex-col items-center gap-2 p-3.5 rounded-xl bg-card border border-border shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 active:translate-y-0"
                  >
                    <div className={`h-10 w-10 rounded-xl ${color} flex items-center justify-center shadow-md`}>
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    <span className="text-xs font-semibold text-foreground text-center leading-tight">{label}</span>
                    <span className="text-xs text-muted-foreground">{desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Recent Donations Section */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold">Recent Donations</h3>
                <button onClick={() => setActiveTab("track")} className="text-xs text-[hsl(340,70%,55%)] font-semibold hover:underline">View all →</button>
              </div>

              {/* Merge demo donations with real donations */}
              {donations.length > 0 || true ? (
                <div className="space-y-3">
                  {/* Real donations first */}
                  {donations.slice(0, 3).map((d) => (
                    <div key={d.id} className="bg-card border border-border rounded-xl p-4 shadow-sm space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[hsl(340,70%,85%)] to-[hsl(340,70%,75%)] dark:from-[hsl(340,40%,25%)] dark:to-[hsl(340,40%,20%)] flex items-center justify-center shadow-sm">
                            <Package className="h-5 w-5 text-[hsl(340,70%,45%)] dark:text-[hsl(340,70%,75%)]" />
                          </div>
                          <div>
                            <p className="font-semibold text-sm">{d.foodType}</p>
                            <p className="text-xs text-muted-foreground">{d.quantity} • {FOOD_CATEGORY_LABELS[d.foodCategory] ?? d.foodCategory}</p>
                          </div>
                        </div>
                        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${STATUS_COLORS[d.status]}`}>{STATUS_LABELS[d.status]}</span>
                      </div>
                      {d.priorityLevel && (
                        <div className={`text-xs px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 font-medium ${
                          d.priorityLevel === "high" ? "bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800" :
                          d.priorityLevel === "medium" ? "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800" :
                          "bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800"
                        }`}>
                          <AlertTriangle className="h-3 w-3" />
                          {d.priorityLevel.toUpperCase()} PRIORITY
                          {d.recommendationLabel && ` • ${d.recommendationLabel}`}
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Demo/Sample donations always shown */}
                  {DEMO_DONATIONS.map((item, i) => (
                    <div key={`demo-${i}`} className="bg-card border border-border rounded-xl p-4 shadow-sm flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[hsl(340,70%,90%)] to-[hsl(340,70%,80%)] dark:from-[hsl(340,40%,20%)] dark:to-[hsl(340,40%,15%)] flex items-center justify-center text-lg shadow-sm">
                          {item.emoji}
                        </div>
                        <div>
                          <p className="font-semibold text-sm">{item.name}</p>
                          <p className="text-xs text-muted-foreground">{item.qty} • {item.date}</p>
                        </div>
                      </div>
                      <span className={`text-xs px-2.5 py-1 rounded-full font-semibold shrink-0 ${item.statusStyle}`}>{item.status}</span>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Impact summary strip */}
            <div className="rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/20 border border-green-200 dark:border-green-800 p-4">
              <div className="flex items-center gap-2 mb-3">
                <Leaf className="h-4 w-4 text-green-600" />
                <span className="text-sm font-bold text-green-800 dark:text-green-300">Your Impact This Month</span>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <p className="text-lg font-bold text-green-700 dark:text-green-400">{wasteReduced || 48}kg</p>
                  <p className="text-xs text-green-600 dark:text-green-500">Waste Saved</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-green-700 dark:text-green-400">{peopleFed || 180}</p>
                  <p className="text-xs text-green-600 dark:text-green-500">People Fed</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-green-700 dark:text-green-400">~32kg</p>
                  <p className="text-xs text-green-600 dark:text-green-500">CO₂ Saved</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Post Donation ── */}
        {activeTab === "post" && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Post Food Donation</h2>
            {submitSuccess && lastCreated && (
              <div className="space-y-2">
                <div className="p-3 bg-green-100 dark:bg-green-900/30 border border-green-300 rounded-lg text-green-800 dark:text-green-400 text-sm font-medium">
                  ✅ Donation posted! Redirecting to tracking…
                </div>
                {/* Show recommendation result */}
                <RecommendationBadge label={lastCreated.recommendationLabel} score={lastCreated.recommendationScore} />
                <PriorityBadge level={lastCreated.priorityLevel} score={lastCreated.priorityScore} />
              </div>
            )}
            <Card>
              <CardHeader>
                <CardTitle>Donation Details</CardTitle>
                <CardDescription>Share information about the food you want to donate</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Food Category */}
                  <div>
                    <Label>Food Category</Label>
                    <Select value={formData.foodCategory} onValueChange={(v) => setFormData({ ...formData, foodCategory: v })}>
                      <SelectTrigger><SelectValue placeholder="Select food category…" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="freshly_cooked">🍲 Freshly Cooked</SelectItem>
                        <SelectItem value="packed_food">📦 Packed Food</SelectItem>
                        <SelectItem value="refrigerated">❄️ Refrigerated</SelectItem>
                      </SelectContent>
                    </Select>
                    {formData.foodCategory && <div className="mt-2"><ExpiryBadge category={formData.foodCategory} /></div>}
                  </div>

                  {/* Simple Food Type — NEW field for AI scoring */}
                  <div>
                    <Label>Food Type <span className="text-xs text-muted-foreground">(for AI recommendation)</span></Label>
                    <Select value={formData.simpleFoodType} onValueChange={(v) => setFormData({ ...formData, simpleFoodType: v })}>
                      <SelectTrigger><SelectValue placeholder="Select food type…" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cooked">🍳 Cooked Food</SelectItem>
                        <SelectItem value="packaged">📦 Packaged Food</SelectItem>
                        <SelectItem value="raw">🥦 Raw / Ingredients</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground mt-1">
                      Used by our AI engine to calculate pickup priority and recommendations.
                    </p>
                  </div>

                  <div><Label>Food Name</Label><Input placeholder="e.g., Rice & Curry" value={formData.foodType} onChange={(e) => setFormData({ ...formData, foodType: e.target.value })} required /></div>

                  {/* Quantity — two fields: text + number */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Quantity (description)</Label>
                      <Input placeholder="e.g., 5 kg, 10 portions" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} required />
                    </div>
                    <div>
                      <Label>Quantity (number) <span className="text-xs text-muted-foreground">for AI</span></Label>
                      <Input
                        type="number"
                        placeholder="e.g., 50"
                        value={formData.quantityNumber}
                        onChange={(e) => setFormData({ ...formData, quantityNumber: e.target.value })}
                        min="0"
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Pickup Location</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="e.g., 123 Main St, Downtown"
                        className="pl-10"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        required
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Including area names like "downtown" or "central" improves NGO matching.
                    </p>
                  </div>

                  <div>
                    <Label>Additional Details</Label>
                    <Textarea placeholder="Any special instructions…" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={3} className="resize-none" />
                  </div>

                  {/* AI Info Banner */}
                  <div className="p-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <p className="text-xs text-blue-700 dark:text-blue-400 font-medium">🤖 AI Recommendation Engine</p>
                    <p className="text-xs text-blue-600 dark:text-blue-500 mt-0.5">
                      After posting, our rule-based AI will automatically compute a recommendation score and priority level based on food type, quantity, expiry time, and location.
                    </p>
                  </div>

                  <Button type="submit" disabled={isSubmitting || !formData.foodCategory} className="w-full bg-[hsl(340,70%,75%)] hover:bg-[hsl(340,70%,70%)] text-gray-800">
                    {isSubmitting ? "Posting & Analysing…" : "Post Donation"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        )}

        {/* ── Track ── */}
        {activeTab === "track" && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Active Donations</h2>
            <p className="text-xs text-muted-foreground flex items-center gap-1"><Wifi className="h-3 w-3" />Status updates in real-time via WebSocket</p>

            {activeDonations.length > 0 ? activeDonations.map((d) => (
              <Card key={d.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{d.foodType}</CardTitle>
                      <CardDescription>{d.quantity} • {FOOD_CATEGORY_LABELS[d.foodCategory] ?? d.foodCategory}</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[d.status]}`}>{STATUS_LABELS[d.status]}</span>
                      <button
                        onClick={() => setDeleteConfirmId(d.id)}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                        title="Delete donation"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="h-4 w-4" /><span>{d.location}</span></div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground"><Clock className="h-4 w-4" /><span>Expires {new Date(d.expiryTime).toLocaleString()}</span></div>

                  {/* ── AI Recommendation Display ── */}
                  {d.recommendationLabel && (
                    <RecommendationBadge label={d.recommendationLabel} score={d.recommendationScore} />
                  )}

                  {/* ── Priority Display ── */}
                  {d.priorityLevel && (
                    <PriorityBadge level={d.priorityLevel} score={d.priorityScore} />
                  )}

                  {/* Pickup urgency message */}
                  {d.priorityLevel === "high" && (
                    <div className="flex items-center gap-2 p-2 bg-red-50 dark:bg-red-950/30 rounded-lg">
                      <AlertTriangle className="h-4 w-4 text-red-600" />
                      <span className="text-xs font-semibold text-red-700 dark:text-red-400">Urgent Pickup Required — contact volunteer now</span>
                    </div>
                  )}

                  {/* Progress tracker */}
                  <div className="mt-3 flex items-center gap-1 text-xs">
                    {["pending", "volunteer_accepted", "picked_up", "delivered"].map((step, i, arr) => (
                      <div key={step} className="flex items-center gap-1">
                        <div className={`h-2 w-2 rounded-full ${arr.indexOf(d.status) >= i ? "bg-[hsl(340,70%,75%)]" : "bg-muted-foreground/30"}`} />
                        {i < arr.length - 1 && <div className="h-px w-4 bg-muted-foreground/20" />}
                      </div>
                    ))}
                    <span className="ml-1 text-muted-foreground">{STATUS_LABELS[d.status]}</span>
                  </div>
                </CardContent>
              </Card>
            )) : (
              <Card><CardContent className="py-12 text-center"><Package className="h-12 w-12 mx-auto text-muted-foreground mb-3" /><p className="text-muted-foreground">No active donations</p></CardContent></Card>
            )}
          </div>
        )}

        {/* ── Delete Confirmation Modal ── */}
        {deleteConfirmId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-black/50"
              onClick={() => !isDeleting && setDeleteConfirmId(null)}
            />
            {/* Dialog */}
            <div className="relative bg-card border border-border rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4">
              {/* Icon */}
              <div className="flex justify-center">
                <div className="h-12 w-12 rounded-full bg-red-100 dark:bg-red-950/40 flex items-center justify-center">
                  <Trash2 className="h-6 w-6 text-red-600" />
                </div>
              </div>
              {/* Text */}
              <div className="text-center space-y-1">
                <h3 className="text-lg font-bold text-foreground">Delete Donation?</h3>
                <p className="text-sm text-muted-foreground">
                  Are you sure you want to delete this donation? This action cannot be undone.
                </p>
              </div>
              {/* Buttons */}
              <div className="flex gap-3 pt-1">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setDeleteConfirmId(null)}
                  disabled={isDeleting}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                  onClick={handleDeleteConfirm}
                  disabled={isDeleting}
                >
                  {isDeleting ? "Deleting…" : "Confirm Delete"}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* ── Analytics ── */}
        {activeTab === "analytics" && (
          <div className="space-y-5">
            <div>
              <h2 className="text-2xl font-bold">Impact & Analytics</h2>
              <p className="text-sm text-muted-foreground mt-0.5">Track your food donation journey</p>
            </div>

            {/* Top stats */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: Package, label: "Total Meals Donated", value: donations.length || 34, color: "text-[hsl(340,70%,55%)]", accent: "bg-gradient-to-br from-[hsl(340,70%,60%)] to-[hsl(340,80%,50%)]", bg: "from-[hsl(340,70%,97%)] to-[hsl(340,70%,92%)] dark:from-[hsl(340,40%,12%)] dark:to-[hsl(340,40%,9%)]", border: "border-[hsl(340,70%,85%)] dark:border-[hsl(340,40%,22%)]" },
                { icon: CheckCircle2, label: "Total Meals Saved", value: completedDonations.length || 28, color: "text-indigo-600 dark:text-indigo-400", accent: "bg-gradient-to-br from-indigo-500 to-indigo-600", bg: "from-indigo-50 to-indigo-100/60 dark:from-indigo-950/30 dark:to-indigo-950/20", border: "border-indigo-200 dark:border-indigo-800" },
                { icon: Users, label: "~People Fed", value: peopleFed || 84, color: "text-amber-600 dark:text-amber-400", accent: "bg-gradient-to-br from-amber-400 to-amber-500", bg: "from-amber-50 to-amber-100/60 dark:from-amber-950/30 dark:to-amber-950/20", border: "border-amber-200 dark:border-amber-800" },
                { icon: Leaf, label: "Food Waste Reduced", value: `${wasteReduced || 56}kg`, color: "text-green-600 dark:text-green-400", accent: "bg-gradient-to-br from-green-500 to-green-600", bg: "from-green-50 to-green-100/60 dark:from-green-950/30 dark:to-green-950/20", border: "border-green-200 dark:border-green-800" },
              ].map(({ icon: Icon, label, value, color, accent, bg, border }) => (
                <div key={label} className={`rounded-xl border ${border} bg-gradient-to-br ${bg} p-4 shadow-sm`}>
                  <div className={`h-8 w-8 rounded-lg ${accent} flex items-center justify-center mb-2 shadow-sm`}>
                    <Icon className="h-4 w-4 text-white" />
                  </div>
                  <p className={`text-2xl font-bold ${color}`}>{value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 font-medium">{label}</p>
                </div>
              ))}
            </div>

            {/* Donation Status Distribution */}
            <div className="bg-card border border-border rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-[hsl(340,70%,60%)] to-[hsl(340,80%,50%)] flex items-center justify-center">
                  <BarChart2 className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">Donation Status Overview</h3>
                  <p className="text-xs text-muted-foreground">Current breakdown of your donations</p>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie
                    data={[
                      { name: "Completed", value: completedDonations.length || 20 },
                      { name: "Active", value: activeDonations.length || 5 },
                      { name: "Pending", value: donations.filter(d => d.status === "pending").length || 4 },
                      { name: "Expired", value: donations.filter(d => d.status === "expired").length || 2 },
                    ]}
                    cx="40%" cy="50%" outerRadius={65} innerRadius={30} dataKey="value"
                  >
                    {["hsl(340,70%,65%)", "#6366f1", "#f59e0b", "#ef4444"].map((c, i) => <Cell key={i} fill={c} />)}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} layout="vertical" align="right" verticalAlign="middle" />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* AI Priority Breakdown */}
            <div className="bg-card border border-border rounded-xl p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-rose-500 to-rose-600 flex items-center justify-center">
                  <Zap className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">AI Priority Breakdown</h3>
                  <p className="text-xs text-muted-foreground">Donations classified by AI priority engine</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  { label: "High", count: donations.filter(d => d.priorityLevel === "high").length || 3, color: "text-red-600 dark:text-red-400", bg: "bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800" },
                  { label: "Medium", count: donations.filter(d => d.priorityLevel === "medium").length || 8, color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800" },
                  { label: "Low", count: donations.filter(d => d.priorityLevel === "low").length || 13, color: "text-green-600 dark:text-green-400", bg: "bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800" },
                ].map((p) => (
                  <div key={p.label} className={`p-3 rounded-xl ${p.bg}`}>
                    <p className={`text-2xl font-bold ${p.color}`}>{p.count}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 font-medium">{p.label} Priority</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Contribution Score */}
            <div className="bg-card border border-border rounded-xl p-4 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-sm font-bold">Donation Contribution Score</h3>
                  <p className="text-xs text-muted-foreground">Based on completion rate &amp; frequency</p>
                </div>
                <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-yellow-400 to-yellow-500 flex items-center justify-center">
                  <Star className="h-4 w-4 text-white" />
                </div>
              </div>
              <div className="flex items-end gap-2 mb-3">
                <span className="text-5xl font-bold text-[hsl(340,70%,55%)]">{score || 82}</span>
                <span className="text-muted-foreground text-sm mb-1">/ 100</span>
                <span className="ml-auto text-xs text-green-600 font-semibold bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-full px-2 py-0.5">Excellent</span>
              </div>
              <div className="h-3 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[hsl(340,70%,65%)] to-[hsl(340,80%,55%)] rounded-full transition-all" style={{ width: `${score || 82}%` }} />
              </div>
            </div>

            <div className="bg-card border border-border rounded-xl p-4 shadow-sm">
              <h3 className="text-sm font-bold mb-3">Monthly Donations</h3>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={MONTHLY_DONATIONS}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  <Bar dataKey="donations" fill="hsl(340,70%,68%)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-card border border-border rounded-xl p-4 shadow-sm">
              <h3 className="text-sm font-bold mb-3">Meal Distribution by Category</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={MEAL_DISTRIBUTION} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                    {MEAL_DISTRIBUTION.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} /><Legend iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-card border border-border rounded-xl p-4 shadow-sm">
              <h3 className="text-sm font-bold mb-3">Food Waste Reduction Trend (kg)</h3>
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={WASTE_TREND}>
                  <defs>
                    <linearGradient id="wasteGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  <Area type="monotone" dataKey="kg" stroke="#22c55e" fill="url(#wasteGrad)" strokeWidth={2.5} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* ── Profile Tab ── */}
        {activeTab === "profile" && (
          <div className="space-y-4">
            {/* Header row */}
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">My Profile</h2>
              {!isEditing ? (
                <Button size="sm" onClick={handleProfileEdit} className="h-8 text-xs">
                  <Edit3 className="h-3 w-3 mr-1" /> Edit Profile
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleProfileSave} disabled={isSaving} className="h-8 text-xs">
                    <Save className="h-3 w-3 mr-1" /> {isSaving ? "Saving..." : "Save Changes"}
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleProfileCancel} className="h-8 text-xs">
                    <X className="h-3 w-3 mr-1" /> Cancel
                  </Button>
                </div>
              )}
            </div>

            {/* Profile Card */}
            <Card className="border-2 border-[hsl(340,70%,75%)]/30">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  {/* Avatar */}
                  <div className="relative shrink-0">
                    <div className="h-20 w-20 rounded-full bg-[hsl(340,70%,75%)] flex items-center justify-center overflow-hidden border-2 border-[hsl(340,70%,75%)]">
                      {profileForm.profileImage ? (
                        <img src={profileForm.profileImage} alt="Profile" className="h-full w-full object-cover" />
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

                  {/* Name & badges */}
                  <div className="flex-1 min-w-0">
                    {isEditing ? (
                      <div className="space-y-2">
                        {isRestaurant && (
                          <div>
                            <Label className="text-xs text-muted-foreground">Restaurant Name</Label>
                            <Input
                              value={profileForm.organizationName}
                              onChange={e => setProfileForm(p => ({ ...p, organizationName: e.target.value }))}
                              className="h-8 text-sm mt-1" placeholder="Restaurant name"
                            />
                          </div>
                        )}
                        <div>
                          <Label className="text-xs text-muted-foreground">Full Name</Label>
                          <Input
                            value={profileForm.name}
                            onChange={e => setProfileForm(p => ({ ...p, name: e.target.value }))}
                            className="h-8 text-sm mt-1" placeholder="Your name"
                          />
                        </div>
                      </div>
                    ) : (
                      <h2 className="text-xl font-bold leading-tight truncate">{displayName || "Donor"}</h2>
                    )}
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      <Badge className="bg-[hsl(340,70%,75%)] text-gray-800 text-xs">
                        {isRestaurant ? "🍽️ Restaurant" : "🏠 Home Donor"}
                      </Badge>
                      <Badge variant="outline" className="text-xs border-green-500 text-green-600">✔ Verified Donor</Badge>
                      <Badge variant="outline" className="text-xs border-indigo-500 text-indigo-600">🔁 Frequent Donor</Badge>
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
                        <Input value={profileForm.phone} onChange={e => setProfileForm(p => ({ ...p, phone: e.target.value }))} className="h-8 text-sm mt-1" placeholder="+91 98765 43210" />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" /> Address</Label>
                        <Input value={profileForm.address} onChange={e => setProfileForm(p => ({ ...p, address: e.target.value }))} className="h-8 text-sm mt-1" placeholder="Your address" />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">About / Bio</Label>
                        <Textarea value={profileForm.bio} onChange={e => setProfileForm(p => ({ ...p, bio: e.target.value }))} className="text-sm mt-1 resize-none" rows={2} placeholder="Tell us about yourself..." />
                      </div>
                    </>
                  ) : (
                    <>
                      {profileForm.phone && <div className="flex items-center gap-2 text-sm"><Phone className="h-4 w-4 text-muted-foreground shrink-0" /><span>{profileForm.phone}</span></div>}
                      {profileForm.address && <div className="flex items-center gap-2 text-sm"><MapPin className="h-4 w-4 text-muted-foreground shrink-0" /><span>{profileForm.address}</span></div>}
                      {profileForm.bio && <p className="text-sm text-muted-foreground italic">"{profileForm.bio}"</p>}
                      {!profileForm.phone && !profileForm.address && !profileForm.bio && (
                        <p className="text-xs text-muted-foreground">Click Edit Profile to add contact info</p>
                      )}
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Donation Statistics */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: Package, label: "Total Donations", value: String(donations.length || 124), color: "text-[hsl(340,70%,60%)]" },
                { icon: Users, label: "Meals Shared", value: String(peopleFed || 2480), color: "text-indigo-500" },
                { icon: Leaf, label: "Food Waste Saved", value: `${wasteReduced || 450} kg`, color: "text-green-500" },
                { icon: Star, label: "Donations This Month", value: String(activeDonations.length || 6), color: "text-yellow-500" },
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

            {/* Tabs: History, Analytics, Settings */}
            <Tabs defaultValue="history">
              <TabsList className="w-full grid grid-cols-3 h-auto p-1">
                <TabsTrigger value="history" className="text-xs py-2"><Clock className="h-3 w-3 mr-1" />History</TabsTrigger>
                <TabsTrigger value="analytics" className="text-xs py-2"><BarChart2 className="h-3 w-3 mr-1" />Analytics</TabsTrigger>
                <TabsTrigger value="settings" className="text-xs py-2"><Settings className="h-3 w-3 mr-1" />Settings</TabsTrigger>
              </TabsList>

              {/* Donation History */}
              <TabsContent value="history" className="mt-3 space-y-2">
                <h3 className="text-sm font-semibold px-1">Recent Donations</h3>
                {PROFILE_DONATION_HISTORY.map(d => (
                  <Card key={d.id}>
                    <CardContent className="py-3 px-4 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">{d.title}</p>
                        <p className="text-xs text-muted-foreground">{d.date} • {d.qty}</p>
                      </div>
                      <Badge className={`text-xs ${STATUS_COLORS_PROFILE[d.status]}`}>{d.status}</Badge>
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
                      {MONTHLY_MEALS.map(({ month, meals }) => {
                        const maxMeals = Math.max(...MONTHLY_MEALS.map(d => d.meals));
                        const height = Math.round((meals / maxMeals) * 100);
                        return (
                          <div key={month} className="flex-1 flex flex-col items-center gap-1">
                            <span className="text-xs font-semibold text-[hsl(340,70%,60%)]">{meals}</span>
                            <div className="w-full rounded-t bg-[hsl(340,70%,75%)]" style={{ height: `${height}%` }} />
                            <span className="text-xs text-muted-foreground">{month}</span>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
                <div className="grid grid-cols-2 gap-3">
                  <Card><CardContent className="pt-4 pb-3 px-4"><p className="text-xl font-bold text-green-600">94%</p><p className="text-xs text-muted-foreground mt-0.5">Pickup Success Rate</p></CardContent></Card>
                  <Card><CardContent className="pt-4 pb-3 px-4"><p className="text-xl font-bold text-indigo-600">18 min</p><p className="text-xs text-muted-foreground mt-0.5">Avg Pickup Time</p></CardContent></Card>
                </div>
              </TabsContent>

              {/* Settings */}
              <TabsContent value="settings" className="mt-3 space-y-3">
                {/* Update Profile */}
                <Card>
                  <CardHeader className="pb-2 cursor-pointer" onClick={() => setActiveSettingsSection(activeSettingsSection === "profile" ? null : "profile")}>
                    <CardTitle className="text-sm flex items-center justify-between">
                      <span className="flex items-center gap-2"><User className="h-4 w-4" />Update Profile Information</span>
                      <span className="text-muted-foreground text-xs">{activeSettingsSection === "profile" ? "▲" : "▼"}</span>
                    </CardTitle>
                  </CardHeader>
                  {activeSettingsSection === "profile" && (
                    <CardContent className="space-y-2 pt-0">
                      <p className="text-xs text-muted-foreground">Use the Edit Profile button at the top to update your profile information.</p>
                      <Button size="sm" className="w-full text-xs" onClick={() => { setActiveSettingsSection(null); handleProfileEdit(); }}>
                        <Edit3 className="h-3 w-3 mr-1" /> Go to Edit Profile
                      </Button>
                    </CardContent>
                  )}
                </Card>

                {/* Change Password */}
                <Card>
                  <CardHeader className="pb-2 cursor-pointer" onClick={() => setActiveSettingsSection(activeSettingsSection === "password" ? null : "password")}>
                    <CardTitle className="text-sm flex items-center justify-between">
                      <span className="flex items-center gap-2"><Settings className="h-4 w-4" />Change Password</span>
                      <span className="text-muted-foreground text-xs">{activeSettingsSection === "password" ? "▲" : "▼"}</span>
                    </CardTitle>
                  </CardHeader>
                  {activeSettingsSection === "password" && (
                    <CardContent className="space-y-2 pt-0">
                      <div>
                        <Label className="text-xs text-muted-foreground">Current Password</Label>
                        <Input type="password" value={passwordForm.current} onChange={e => setPasswordForm(p => ({ ...p, current: e.target.value }))} className="h-8 text-sm mt-1" placeholder="Current password" />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">New Password</Label>
                        <Input type="password" value={passwordForm.next} onChange={e => setPasswordForm(p => ({ ...p, next: e.target.value }))} className="h-8 text-sm mt-1" placeholder="New password (min 6 chars)" />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">Confirm New Password</Label>
                        <Input type="password" value={passwordForm.confirm} onChange={e => setPasswordForm(p => ({ ...p, confirm: e.target.value }))} className="h-8 text-sm mt-1" placeholder="Confirm new password" />
                      </div>
                      <Button size="sm" className="w-full text-xs" onClick={handlePasswordChange}>
                        <Save className="h-3 w-3 mr-1" /> Update Password
                      </Button>
                    </CardContent>
                  )}
                </Card>

                {/* Notification Preferences */}
                <Card>
                  <CardHeader className="pb-2 cursor-pointer" onClick={() => setActiveSettingsSection(activeSettingsSection === "notifs" ? null : "notifs")}>
                    <CardTitle className="text-sm flex items-center justify-between">
                      <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4" />Notification Preferences</span>
                      <span className="text-muted-foreground text-xs">{activeSettingsSection === "notifs" ? "▲" : "▼"}</span>
                    </CardTitle>
                  </CardHeader>
                  {activeSettingsSection === "notifs" && (
                    <CardContent className="space-y-3 pt-0">
                      {[
                        { key: "email" as const, label: "Email Notifications", desc: "Receive pickup alerts via email" },
                        { key: "whatsapp" as const, label: "WhatsApp Alerts", desc: "Get messages when food is picked up" },
                        { key: "weeklyReport" as const, label: "Weekly Report", desc: "Summary of your donation impact" },
                      ].map(({ key, label, desc }) => (
                        <div key={key} className="flex items-center justify-between py-2 border-b last:border-0">
                          <div>
                            <p className="text-sm font-medium">{label}</p>
                            <p className="text-xs text-muted-foreground">{desc}</p>
                          </div>
                          <button
                            onClick={() => setNotifications(n => ({ ...n, [key]: !n[key] }))}
                            className={`h-5 w-9 rounded-full relative transition-colors ${notifications[key] ? "bg-primary" : "bg-muted"}`}
                          >
                            <div className={`h-4 w-4 rounded-full bg-white absolute top-0.5 transition-transform ${notifications[key] ? "right-0.5" : "left-0.5"}`} />
                          </button>
                        </div>
                      ))}
                    </CardContent>
                  )}
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-md border-t border-border z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="flex items-center justify-around max-w-md mx-auto px-2 py-2">
          {TABS.map(({ id, label, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button key={id} onClick={() => setActiveTab(id)}
                className={`relative flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all duration-200 min-w-[56px] ${
                  isActive
                    ? "text-white"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                }`}>
                {isActive && (
                  <div className="absolute inset-0 bg-gradient-to-b from-[hsl(340,70%,60%)] to-[hsl(340,80%,50%)] rounded-xl shadow-md" />
                )}
                <Icon className={`h-5 w-5 relative z-10 transition-transform duration-200 ${isActive ? "scale-110" : ""}`} />
                <span className={`text-xs font-medium relative z-10 ${isActive ? "font-bold" : ""}`}>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
