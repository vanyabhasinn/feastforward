import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MapView } from "@/components/MapView";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import {
  ArrowLeft, Building2, MapPin, Package, BarChart2, Wifi,
  AlertTriangle, Users, Leaf, TrendingUp, Clock, CheckCircle2,
  ShieldCheck, Zap, Filter, SortDesc, Bell, Phone,
  Plus, RefreshCw, Truck, Heart, AlertCircle, Calendar,
  ChevronDown, ChevronUp, Loader2, X, MessageSquare, Star,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useWebSocket } from "@/hooks/useWebSocket";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, AreaChart, Area,
} from "recharts";

// Food image helper – picks a relevant Unsplash image based on foodType keyword
const FOOD_IMAGES: { keywords: string[]; url: string }[] = [
  { keywords: ["sandwich", "salad", "wrap", "sub"], url: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600&q=80" },
  { keywords: ["pizza", "slice"], url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&q=80" },
  { keywords: ["rice", "curry", "dal", "biryani", "pulao"], url: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&q=80" },
  { keywords: ["bread", "bakery", "roti", "naan", "bun", "butter", "pastry"], url: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&q=80" },
  { keywords: ["fruit", "vegetable", "produce", "fresh"], url: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=600&q=80" },
  { keywords: ["packed", "packaged", "box", "container", "sealed"], url: "https://images.unsplash.com/photo-1585951237318-9ea5e175b891?w=600&q=80" },
  { keywords: ["soup", "stew", "broth"], url: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&q=80" },
  { keywords: ["burger", "bun", "patty"], url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80" },
  { keywords: ["pasta", "noodle", "spaghetti"], url: "https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?w=600&q=80" },
  { keywords: ["snack", "chips", "biscuit", "cookie"], url: "https://images.unsplash.com/photo-1606312619070-d48b5c7a77b3?w=600&q=80" },
];
const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80",
  "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=600&q=80",
  "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600&q=80",
];
function getFoodImage(foodType: string, id: string): string {
  const lower = (foodType || "").toLowerCase();
  for (const entry of FOOD_IMAGES) {
    if (entry.keywords.some(k => lower.includes(k))) return entry.url;
  }
  const idx = id ? id.charCodeAt(id.length - 1) % FALLBACK_IMAGES.length : 0;
  return FALLBACK_IMAGES[idx];
}
import riderImg from "@assets/generated_images/Food_delivery_rider_2d1b4060.png";
import type { Donation } from "@shared/schema";

const BRAND = "hsl(340,70%,75%)";
const CHART_COLORS = [BRAND, "#6366f1", "#22c55e", "#f59e0b", "#ef4444"];

const MONTHLY_DISTRIBUTION = [
  { month: "Jul", distributed: 48, received: 55 },
  { month: "Aug", distributed: 72, received: 80 },
  { month: "Sep", distributed: 61, received: 68 },
  { month: "Oct", distributed: 95, received: 102 },
  { month: "Nov", distributed: 113, received: 120 },
  { month: "Dec", distributed: 88, received: 94 },
];
const REQUEST_STATUS = [
  { name: "Completed", value: 68 },
  { name: "Accepted", value: 18 },
  { name: "Pending", value: 14 },
];
const WASTE_TREND = [
  { month: "Jul", prevented: 96 },
  { month: "Aug", prevented: 144 },
  { month: "Sep", prevented: 122 },
  { month: "Oct", prevented: 190 },
  { month: "Nov", prevented: 226 },
  { month: "Dec", prevented: 176 },
];
const RECENT_ACTIVITY = [
  { id: "1", donor: "Spice Garden Restaurant", item: "Vegetable Curry", qty: "20 kg", time: "2 min ago", status: "pending" },
  { id: "2", donor: "Downtown Bakery", item: "Bread & Pastries", qty: "15 items", time: "18 min ago", status: "accepted" },
  { id: "3", donor: "Family Home – Priya S.", item: "Dal & Rice", qty: "8 kg", time: "45 min ago", status: "delivered" },
  { id: "4", donor: "City Hotel Kitchen", item: "Mixed Sandwiches", qty: "50 pcs", time: "1 hr ago", status: "delivered" },
];
const EMERGENCY_ALERTS = [
  { id: "a1", title: "High-demand zone alert", area: "Sector 12 – 3 requests waiting", urgency: "high" },
  { id: "a2", title: "Expiring donation in 30 min", area: "Downtown Kitchen – Cooked food", urgency: "medium" },
];
const VOLUNTEER_LEADERBOARD = [
  { rank: 1, name: "Arjun Mehta", deliveries: 31, badge: "🏆" },
  { rank: 2, name: "Priya Sharma", deliveries: 27, badge: "🥈" },
  { rank: 3, name: "Rahul Verma", deliveries: 24, badge: "🥉" },
  { rank: 4, name: "Sneha Patel", deliveries: 19, badge: "⭐" },
  { rank: 5, name: "Karan Gupta", deliveries: 16, badge: "⭐" },
];
const NEARBY_DONORS_MOCK = [
  { id: "d1", name: "Spice Garden Restaurant", donorType: "restaurant", organizationName: "Spice Garden", activeDonations: 3, distance: "0.8 km", rating: "⭐⭐⭐⭐⭐" },
  { id: "d2", name: "Downtown Bakery", donorType: "restaurant", organizationName: "Downtown Bakery", activeDonations: 1, distance: "1.2 km", rating: "⭐⭐⭐⭐" },
  { id: "d3", name: "Priya Sharma", donorType: "home", organizationName: null, activeDonations: 2, distance: "2.5 km", rating: "⭐⭐⭐⭐⭐" },
  { id: "d4", name: "City Hotel Kitchen", donorType: "restaurant", organizationName: "City Hotel", activeDonations: 0, distance: "3.1 km", rating: "⭐⭐⭐⭐" },
];

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  accepted: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  delivered: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  distributed: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  pickup_requested: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
};

const PRIORITY_COLORS: Record<string, string> = {
  high: "bg-red-100 text-red-700 border-red-300 dark:bg-red-950/30 dark:text-red-400 dark:border-red-700",
  medium: "bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-700",
  low: "bg-green-100 text-green-700 border-green-300 dark:bg-green-950/30 dark:text-green-400 dark:border-green-700",
};

type Analytics = { totalDonations: number; deliveredDonations: number; activeDonors: number; peopleFed: number; foodWasteReduced: number };
type PriorityFilter = "all" | "high" | "medium" | "low";
type FoodRequest = {
  id: string; ngoId: string; mealsNeeded: number; foodType: string;
  requiredBefore: string; location: string; priorityLevel: string;
  notes?: string; requestStatus: string; isEmergency: boolean;
  emergencyLevel?: string; isRecurring: boolean; repeatType: string;
  nextRequestDate?: string; createdAt: string;
};
type Volunteer = { id: string; name: string; volunteerType?: string; status?: string };

// ── Food Request Form Component ──────────────────────────────────────
function FoodRequestForm({ onSubmit, onCancel }: { onSubmit: (data: any) => void; onCancel: () => void }) {
  const [form, setForm] = useState({
    mealsNeeded: "", foodType: "", requiredBefore: "", location: "",
    priorityLevel: "medium", notes: "", isEmergency: false,
    emergencyLevel: "", isRecurring: false, repeatType: "none",
  });

  const handleSubmit = () => {
    if (!form.mealsNeeded || !form.foodType || !form.requiredBefore || !form.location) {
      alert("Please fill required fields: meals needed, food type, required before time, and location.");
      return;
    }
    onSubmit({ ...form, mealsNeeded: parseInt(form.mealsNeeded) });
  };

  return (
    <Card className="border-2 border-primary/30 shadow-md rounded-2xl overflow-hidden">
      <div className="h-1.5 bg-gradient-to-r from-[hsl(340,70%,60%)] to-[hsl(340,80%,50%)]" />
      <CardHeader className="pb-3 pt-4">
        <CardTitle className="text-base flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-[hsl(340,70%,60%)] to-[hsl(340,80%,50%)] flex items-center justify-center shadow-sm">
            <Plus className="h-4 w-4 text-white" />
          </div>
          Create Food Request
        </CardTitle>
        <CardDescription>Request food from nearby donors and restaurants</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-muted-foreground">Meals Needed *</label>
            <input
              type="number"
              placeholder="e.g. 100"
              className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
              value={form.mealsNeeded}
              onChange={e => setForm(p => ({ ...p, mealsNeeded: e.target.value }))}
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground">Food Type *</label>
            <input
              type="text"
              placeholder="e.g. Cooked meals"
              className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
              value={form.foodType}
              onChange={e => setForm(p => ({ ...p, foodType: e.target.value }))}
            />
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold text-muted-foreground">Required Before *</label>
          <input
            type="datetime-local"
            className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
            value={form.requiredBefore}
            onChange={e => setForm(p => ({ ...p, requiredBefore: e.target.value }))}
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-muted-foreground">Pickup Location *</label>
          <input
            type="text"
            placeholder="NGO address"
            className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
            value={form.location}
            onChange={e => setForm(p => ({ ...p, location: e.target.value }))}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-muted-foreground">Priority</label>
            <select
              className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
              value={form.priorityLevel}
              onChange={e => setForm(p => ({ ...p, priorityLevel: e.target.value }))}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground">Repeat</label>
            <select
              className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
              value={form.repeatType}
              onChange={e => setForm(p => ({ ...p, repeatType: e.target.value, isRecurring: e.target.value !== "none" }))}
            >
              <option value="none">One-time</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold text-muted-foreground">Notes / Description</label>
          <textarea
            placeholder="e.g. Need 100 cooked meals before 8 PM for disaster relief"
            rows={2}
            className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
            value={form.notes}
            onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
          />
        </div>
        <div className="flex items-center gap-3 p-3 bg-red-50 dark:bg-red-950/30 rounded-xl border border-red-200 dark:border-red-800">
          <input
            type="checkbox"
            id="emergency"
            checked={form.isEmergency}
            onChange={e => setForm(p => ({ ...p, isEmergency: e.target.checked }))}
            className="h-4 w-4"
          />
          <label htmlFor="emergency" className="text-sm font-semibold text-red-700 dark:text-red-400">
            🚨 Mark as Emergency Request
          </label>
        </div>
        <div className="flex gap-2 pt-1">
          <Button onClick={handleSubmit} className="flex-1 rounded-xl shadow-sm">Submit Request</Button>
          <Button variant="outline" onClick={onCancel} className="flex-1 rounded-xl">Cancel</Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ── Status badge helper ───────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  const labels: Record<string, string> = {
    available: "Available", accepted: "Accepted", declined: "Declined",
    pickup_requested: "Pickup Requested", picked_up: "Picked Up",
    delivered: "Received", distributed: "Distributed",
    pending: "Pending", volunteer_accepted: "Volunteer Accepted",
    waiting_volunteer: "Waiting for Volunteer",
  };
  const label = labels[status] ?? status;
  return (
    <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${STATUS_COLORS[status] ?? "bg-muted text-muted-foreground"}`}>
      {label}
    </span>
  );
}

// ── Progress stepper for donation lifecycle ───────────────────────────
const LIFECYCLE_STEPS = ["accepted", "pickup_requested", "picked_up", "delivered", "distributed"];
function DonationLifecycle({ status }: { status: string }) {
  const stepIdx = LIFECYCLE_STEPS.indexOf(status);
  return (
    <div className="flex items-center gap-1 mt-3">
      {LIFECYCLE_STEPS.map((step, i) => (
        <div key={step} className="flex items-center flex-1">
          <div className={`h-2.5 w-2.5 rounded-full shrink-0 ${i <= stepIdx ? "bg-primary" : "bg-muted"}`} />
          {i < LIFECYCLE_STEPS.length - 1 && (
            <div className={`h-0.5 flex-1 ${i < stepIdx ? "bg-primary" : "bg-muted"}`} />
          )}
        </div>
      ))}
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────
export default function NgoDashboard() {
  const { user } = useAuth(true);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [liveDonations, setLiveDonations] = useState<Donation[]>([]);
  const [acceptedDonations, setAcceptedDonations] = useState<Donation[]>([]);
  const [foodRequests, setFoodRequests] = useState<FoodRequest[]>([]);
  const [emergencyRequests, setEmergencyRequests] = useState<FoodRequest[]>([]);
  const [nearbyDonors, setNearbyDonors] = useState<any[]>(NEARBY_DONORS_MOCK);
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("all");
  const [donorFilter, setDonorFilter] = useState<"closest" | "quantity" | "expiring" | "priority">("closest");
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [toastType, setToastType] = useState<"success" | "error" | "info">("success");
  const [activeTab, setActiveTab] = useState("analytics");
  const [declineModal, setDeclineModal] = useState<{ donationId: string; donationName: string } | null>(null);
  const [declineReason, setDeclineReason] = useState("");
  const [processedIds, setProcessedIds] = useState<Record<string, "accepted" | "declined" | "pickup_requested">>({});

  function showToast(msg: string, type: "success" | "error" | "info" = "success") {
    setToastMsg(msg);
    setToastType(type);
    setTimeout(() => setToastMsg(null), 4000);
  }

  const fetchAll = async () => {
    try {
      const [analyticsRes, donationsRes, acceptedRes, requestsRes, emergencyRes, volunteersRes] = await Promise.all([
        fetch("/api/analytics"),
        fetch("/api/donations"),
        fetch("/api/donations/ngo/accepted"),
        fetch("/api/food-requests/my"),
        fetch("/api/food-requests/emergency"),
        fetch("/api/volunteers/available"),
      ]);
      if (analyticsRes.ok) setAnalytics(await analyticsRes.json());
      if (donationsRes.ok) setLiveDonations(await donationsRes.json());
      if (acceptedRes.ok) setAcceptedDonations(await acceptedRes.json());
      if (requestsRes.ok) setFoodRequests(await requestsRes.json());
      if (emergencyRes.ok) setEmergencyRequests(await emergencyRes.json());
      if (volunteersRes.ok) setVolunteers(await volunteersRes.json());
    } catch (_) {}
  };

  useEffect(() => { fetchAll(); }, []);

  useWebSocket((event) => {
    if (event === "connected") setWsConnected(true);
    if (["donation_created", "donation_status_updated", "donations_refreshed", "volunteer_assigned", "food_request_created", "food_request_updated", "emergency_request"].includes(event)) {
      fetchAll();
    }
  });

  // NGO action handlers
  const handleAccept = async (donationId: string) => {
    if (actionLoading) return;
    setActionLoading(donationId + "-accept");
    setProcessedIds(prev => ({ ...prev, [donationId]: "accepted" }));
    try {
      const res = await fetch(`/api/donations/${donationId}/accept`, { method: "PATCH" });
      if (res.ok) {
        showToast("✅ Donation accepted! Moving to Requested tab.", "success");
        fetchAll();
        setTimeout(() => setActiveTab("requested"), 800);
      } else {
        setProcessedIds(prev => { const next = { ...prev }; delete next[donationId]; return next; });
        showToast("❌ Failed to accept donation. Please try again.", "error");
      }
    } catch (_) {
      setProcessedIds(prev => { const next = { ...prev }; delete next[donationId]; return next; });
      showToast("❌ Network error. Please try again.", "error");
    } finally { setActionLoading(null); }
  };

  const openDeclineModal = (donationId: string, donationName: string) => {
    if (actionLoading) return;
    setDeclineReason("");
    setDeclineModal({ donationId, donationName });
  };

  const handleDecline = async () => {
    if (!declineModal) return;
    const { donationId } = declineModal;
    setDeclineModal(null);
    setActionLoading(donationId + "-decline");
    setProcessedIds(prev => ({ ...prev, [donationId]: "declined" }));
    try {
      const res = await fetch(`/api/donations/${donationId}/decline`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: declineReason || undefined }),
      });
      if (res.ok) {
        showToast("🚫 Donation declined" + (declineReason ? ` — Reason: ${declineReason}` : "."), "info");
        fetchAll();
      } else {
        setProcessedIds(prev => { const next = { ...prev }; delete next[donationId]; return next; });
        showToast("❌ Failed to decline donation. Please try again.", "error");
      }
    } catch (_) {
      setProcessedIds(prev => { const next = { ...prev }; delete next[donationId]; return next; });
      showToast("❌ Network error. Please try again.", "error");
    } finally { setActionLoading(null); }
  };

  const handleRequestPickup = async (donationId: string) => {
    if (actionLoading) return;
    setActionLoading(donationId + "-pickup");
    setProcessedIds(prev => ({ ...prev, [donationId]: "pickup_requested" }));
    try {
      const res = await fetch(`/api/donations/${donationId}/request-pickup`, { method: "PATCH" });
      if (res.ok) {
        const data = await res.json();
        showToast(data.autoAssignedVolunteer
          ? `🚚 Pickup requested! Volunteer ${data.autoAssignedVolunteer} assigned.`
          : "🚚 Pickup requested! Notifying available volunteers.", "success");
        fetchAll();
      } else {
        setProcessedIds(prev => { const next = { ...prev }; delete next[donationId]; return next; });
        showToast("❌ Failed to request pickup. Please try again.", "error");
      }
    } catch (_) {
      setProcessedIds(prev => { const next = { ...prev }; delete next[donationId]; return next; });
      showToast("❌ Network error. Please try again.", "error");
    } finally { setActionLoading(null); }
  };

  const handleAssignVolunteer = async (donationId: string, volunteerId: string) => {
    try {
      await fetch(`/api/donations/${donationId}/assign-volunteer`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ volunteerId }),
      });
      showToast("👤 Volunteer assigned!");
      fetchAll();
    } catch (_) {}
  };

  const handleMarkDelivered = async (donationId: string) => {
    try {
      await fetch(`/api/donations/${donationId}/delivered`, { method: "PATCH" });
      showToast("📦 Marked as delivered!");
      fetchAll();
    } catch (_) {}
  };

  const handleMarkDistributed = async (donationId: string) => {
    try {
      await fetch(`/api/donations/${donationId}/distributed`, { method: "PATCH" });
      showToast("🎉 Marked as distributed!");
      fetchAll();
    } catch (_) {}
  };

  const handleSubmitFoodRequest = async (data: any) => {
    try {
      const res = await fetch("/api/food-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setShowRequestForm(false);
        showToast(data.isEmergency ? "🚨 Emergency request posted!" : "✅ Food request created!");
        fetchAll();
      }
    } catch (_) {}
  };

  const handleContactDonor = (donorName: string) => {
    showToast(`📞 Contacting ${donorName}... (Feature connects via in-app messaging)`);
  };

  const handleSendRequest = (donorName: string) => {
    showToast(`📨 Request sent to ${donorName}!`);
  };

  // Computed values
  const totalRequests = analytics?.totalDonations ?? 120;
  const totalDistributed = analytics?.deliveredDonations ?? 68;
  const activeDonors = analytics?.activeDonors ?? 24;
  const activeVols = volunteers.length + 18;
  const peopleFed = analytics?.peopleFed ?? totalDistributed * 3;
  const wastePrevent = analytics?.foodWasteReduced ?? totalDistributed * 2;
  const pending = totalRequests - totalDistributed;

  const expiringAlerts = liveDonations.filter((d) => {
    const hrs = (new Date(d.expiryTime).getTime() - Date.now()) / (1000 * 60 * 60);
    return hrs > 0 && hrs < 3 && (d.status === "available" || d.status === "pending");
  });

  const filteredDonations = liveDonations.filter((d) =>
    (priorityFilter === "all" || d.priorityLevel === priorityFilter) &&
    (d.status === "available" || d.status === "pending")
  );

  const highPriorityDonations = liveDonations.filter(d => d.priorityLevel === "high" && (d.status === "available" || d.status === "pending"));

  const mockAvailableDonations = [
    { id: "m1", foodType: "Fresh Sandwiches & Salads", quantity: "20 servings", location: "Downtown Kitchen, 123 Main St", expiryTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), status: "available", priorityLevel: "high", recommendationScore: 85, recommendationLabel: "Recommended for Immediate Pickup", simpleFoodType: "cooked" },
    { id: "m2", foodType: "Vegetable Curry & Rice", quantity: "15 servings", location: "Community Center, 456 Oak Ave", expiryTime: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(), status: "available", priorityLevel: "medium", recommendationScore: 55, recommendationLabel: "Standard Priority Donation", simpleFoodType: "cooked" },
    { id: "m3", foodType: "Pizza Slices", quantity: "30 slices", location: "Pizza Place, 789 Elm St", expiryTime: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(), status: "available", priorityLevel: "low", recommendationScore: 30, recommendationLabel: "Suitable for Scheduled Pickup", simpleFoodType: "packaged" },
  ] as any[];

  const filteredMock = mockAvailableDonations.filter((d: any) =>
    priorityFilter === "all" || d.priorityLevel === priorityFilter
  );
  const displayDonations = liveDonations.length > 0 ? filteredDonations : filteredMock;

  const mockAccepted = [
    { id: "a1", foodType: "Dal & Rice - 50 portions", quantity: "50 portions", location: "Sector 5 Market", status: "accepted", volunteerId: null, priorityLevel: "high" },
    { id: "a2", foodType: "Bread & Butter - 30 pcs", quantity: "30 pcs", location: "Central Mall Food Court", status: "pickup_requested", volunteerId: "v1", priorityLevel: "medium" },
  ] as any[];

  const displayAccepted = acceptedDonations.length > 0 ? acceptedDonations : mockAccepted;

  const mockFoodRequests: FoodRequest[] = [
    { id: "r1", ngoId: "ngo1", mealsNeeded: 100, foodType: "Cooked meals", requiredBefore: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(), location: "Shelter, Sector 7", priorityLevel: "high", notes: "For flood relief camp", requestStatus: "pending", isEmergency: false, isRecurring: false, repeatType: "none", createdAt: new Date().toISOString() },
    { id: "r2", ngoId: "ngo1", mealsNeeded: 50, foodType: "Packed food", requiredBefore: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(), location: "Children Home, Block B", priorityLevel: "medium", requestStatus: "accepted", isEmergency: false, isRecurring: true, repeatType: "weekly", createdAt: new Date().toISOString() },
  ];
  const displayRequests = foodRequests.length > 0 ? foodRequests : mockFoodRequests;

  const mockEmergency: FoodRequest[] = [
    { id: "e1", ngoId: "ngo1", mealsNeeded: 500, foodType: "Any food", requiredBefore: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), location: "Disaster Relief Camp, Area 9", priorityLevel: "high", notes: "Flood victims – urgent", requestStatus: "pending", isEmergency: true, emergencyLevel: "critical", isRecurring: false, repeatType: "none", createdAt: new Date().toISOString() },
  ];
  const displayEmergency = emergencyRequests.length > 0 ? emergencyRequests : mockEmergency;

  const ngoName = user?.organizationName ?? user?.name ?? "NGO";
  const ngoInitials = ngoName.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2) || "NG";

  // Tab config for bottom nav
  const NAV_TABS = [
    { id: "analytics", label: "Dashboard", Icon: BarChart2 },
    { id: "available", label: "Available", Icon: Package },
    { id: "requested", label: "Requested", Icon: Building2 },
    { id: "requests", label: "Requests", Icon: Plus },
    { id: "nearby", label: "Nearby", Icon: Users },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background pb-20">
      {/* Toast notification */}
      {toastMsg && (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-xl shadow-2xl text-sm font-semibold flex items-center gap-2 max-w-xs w-full transition-all duration-300 border ${
          toastType === "error"
            ? "bg-red-600 text-white border-red-700"
            : toastType === "info"
            ? "bg-gray-800 text-white border-gray-700"
            : "bg-green-600 text-white border-green-700"
        }`}>
          <span className="flex-1">{toastMsg}</span>
          <button onClick={() => setToastMsg(null)} className="shrink-0 opacity-70 hover:opacity-100">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Decline Confirmation Modal */}
      {declineModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">
          <div className="bg-card rounded-2xl shadow-2xl w-full max-w-sm p-5 space-y-4 border border-border">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-red-100 dark:bg-red-950/50 rounded-xl">
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <h3 className="font-bold text-base">Decline Donation?</h3>
                <p className="text-xs text-muted-foreground">{declineModal.donationName}</p>
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground">Reason (optional)</label>
              <textarea
                rows={2}
                placeholder="e.g. Cannot accommodate this food type right now..."
                className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
                value={declineReason}
                onChange={e => setDeclineReason(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setDeclineModal(null)}>Cancel</Button>
              <Button variant="destructive" className="flex-1 rounded-xl" onClick={handleDecline}>❌ Confirm Decline</Button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border px-4 py-3 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link href="/"><Button variant="ghost" size="icon" className="rounded-xl"><ArrowLeft className="h-5 w-5" /></Button></Link>
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[hsl(340,70%,70%)] to-[hsl(340,80%,55%)] flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-lg">🌱</span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">FeastForward</h1>
              <p className="text-xs text-muted-foreground">NGO Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {wsConnected && (
              <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 dark:bg-green-950/30 px-2 py-1 rounded-full border border-green-200 dark:border-green-800">
                <Wifi className="h-3 w-3" />Live
              </span>
            )}
            <ThemeToggle />
            <Link href="/profile">
              <Button variant="outline" size="sm" className="text-xs h-8 rounded-xl">Profile</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 py-5 overflow-y-auto">
        {/* Emergency Banner */}
        {displayEmergency.length > 0 && (
          <div className="mb-5 p-4 rounded-2xl bg-gradient-to-r from-red-600 to-red-700 text-white flex items-center gap-3 shadow-lg">
            <div className="h-9 w-9 rounded-full bg-white/20 flex items-center justify-center shrink-0">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold">🚨 {displayEmergency.length} Emergency Request Active</p>
              <p className="text-xs opacity-90">{displayEmergency[0].mealsNeeded} meals needed at {displayEmergency[0].location}</p>
            </div>
            <Badge className="bg-white text-red-600 text-xs font-bold shrink-0">{displayEmergency[0].emergencyLevel ?? "CRITICAL"}</Badge>
          </div>
        )}

        {/* Tab navigation - split into two rows */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-5">
          <div className="space-y-2">
            <TabsList className="w-full grid grid-cols-3 h-auto p-1 rounded-xl bg-muted/60">
              <TabsTrigger value="analytics" className="text-xs py-2 rounded-lg data-[state=active]:shadow-sm">
                <BarChart2 className="h-3.5 w-3.5 mr-1" />Analytics
              </TabsTrigger>
              <TabsTrigger value="available" className="text-xs py-2 rounded-lg data-[state=active]:shadow-sm">
                <Package className="h-3.5 w-3.5 mr-1" />Available
              </TabsTrigger>
              <TabsTrigger value="requested" className="text-xs py-2 rounded-lg data-[state=active]:shadow-sm">
                <Building2 className="h-3.5 w-3.5 mr-1" />Requested
              </TabsTrigger>
            </TabsList>
            <TabsList className="w-full grid grid-cols-4 h-auto p-1 rounded-xl bg-muted/60">
              <TabsTrigger value="requests" className="text-xs py-2 rounded-lg data-[state=active]:shadow-sm">
                <Plus className="h-3.5 w-3.5 mr-1" />My Req
              </TabsTrigger>
              <TabsTrigger value="nearby" className="text-xs py-2 rounded-lg data-[state=active]:shadow-sm">
                <Users className="h-3.5 w-3.5 mr-1" />Nearby
              </TabsTrigger>
              <TabsTrigger value="emergency" className="text-xs py-2 rounded-lg data-[state=active]:shadow-sm">
                <AlertCircle className="h-3.5 w-3.5 mr-1" />SOS
              </TabsTrigger>
              <TabsTrigger value="map" className="text-xs py-2 rounded-lg data-[state=active]:shadow-sm">
                <MapPin className="h-3.5 w-3.5 mr-1" />Map
              </TabsTrigger>
            </TabsList>
          </div>

          {/* ── ANALYTICS TAB ── */}
          <TabsContent value="analytics">
            <div className="space-y-5">

              {/* Welcome Hero Banner */}
              <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[hsl(340,70%,60%)] via-[hsl(340,65%,68%)] to-[hsl(20,80%,65%)] p-5 shadow-lg">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-8 translate-x-8" />
                <div className="absolute bottom-0 left-0 w-20 h-20 bg-white/10 rounded-full translate-y-6 -translate-x-4" />
                <div className="relative flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <p className="text-white/80 text-sm font-medium mb-0.5">Welcome back 👋</p>
                    <h2 className="text-white text-xl font-bold leading-tight">{ngoName}</h2>
                    <p className="text-white/85 text-xs mt-2 leading-relaxed">NGO Operations Center 🌱<br/>Making a difference, one meal at a time.</p>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <div className="h-14 w-14 rounded-full bg-white/20 backdrop-blur-sm border-2 border-white/40 flex items-center justify-center shadow-md">
                      <span className="text-white font-bold text-xl">{ngoInitials}</span>
                    </div>
                    <div className="flex items-center gap-1 bg-white/20 backdrop-blur-sm border border-white/30 rounded-full px-2 py-0.5">
                      <Star className="h-3 w-3 text-yellow-200 fill-yellow-200" />
                      <span className="text-white text-xs font-semibold">Verified NGO</span>
                    </div>
                  </div>
                </div>
                <div className="relative mt-3 flex items-center gap-2">
                  <div className="flex items-center gap-1.5 bg-white/20 backdrop-blur-sm rounded-full px-3 py-1.5 border border-white/30">
                    <Heart className="h-3.5 w-3.5 text-pink-200 fill-pink-200" />
                    <span className="text-white text-xs font-semibold">{peopleFed} people fed this month 🎉</span>
                  </div>
                </div>
              </div>

              {/* Smart Alerts */}
              {expiringAlerts.length > 0 && (
                <div className="flex items-start gap-3 p-3.5 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-xl shadow-sm">
                  <div className="h-8 w-8 rounded-full bg-red-100 dark:bg-red-900/50 flex items-center justify-center shrink-0">
                    <Bell className="h-4 w-4 text-red-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-red-700 dark:text-red-400">⚡ {expiringAlerts.length} donation{expiringAlerts.length > 1 ? "s" : ""} expiring within 3 hours!</p>
                    <p className="text-xs text-red-600 dark:text-red-500 mt-0.5">Immediate volunteer dispatch recommended</p>
                  </div>
                </div>
              )}
              {highPriorityDonations.length > 0 && (
                <div className="flex items-start gap-3 p-3.5 bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800 rounded-xl shadow-sm">
                  <div className="h-8 w-8 rounded-full bg-orange-100 dark:bg-orange-900/50 flex items-center justify-center shrink-0">
                    <Zap className="h-4 w-4 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-orange-800 dark:text-orange-400">🚨 Urgent Pickup Needed</p>
                    <p className="text-xs text-orange-700 dark:text-orange-500 mt-0.5">{highPriorityDonations.length} high priority donation{highPriorityDonations.length > 1 ? "s" : ""} available</p>
                  </div>
                </div>
              )}
              {EMERGENCY_ALERTS.map((alert) => (
                <div key={alert.id} className={`flex items-start gap-3 p-3.5 rounded-xl border shadow-sm ${alert.urgency === "high" ? "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800" : "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800"}`}>
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${alert.urgency === "high" ? "bg-red-100 dark:bg-red-900/50" : "bg-amber-100 dark:bg-amber-900/50"}`}>
                    <AlertTriangle className={`h-4 w-4 ${alert.urgency === "high" ? "text-red-600" : "text-amber-600"}`} />
                  </div>
                  <div>
                    <p className={`text-sm font-bold ${alert.urgency === "high" ? "text-red-800 dark:text-red-400" : "text-amber-800 dark:text-amber-400"}`}>{alert.title}</p>
                    <p className={`text-xs mt-0.5 ${alert.urgency === "high" ? "text-red-700 dark:text-red-500" : "text-amber-700 dark:text-amber-500"}`}>{alert.area}</p>
                  </div>
                </div>
              ))}

              {/* KPI Stats Grid */}
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Operations Overview</h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { icon: Package, label: "Food Requests", value: totalRequests, color: "text-[hsl(340,70%,55%)]", bg: "from-[hsl(340,70%,97%)] to-[hsl(340,70%,93%)] dark:from-[hsl(340,40%,12%)] dark:to-[hsl(340,40%,10%)]", border: "border-[hsl(340,70%,85%)] dark:border-[hsl(340,40%,25%)]", accent: "bg-[hsl(340,70%,75%)]" },
                    { icon: TrendingUp, label: "Meals Received", value: totalDistributed, color: "text-indigo-600 dark:text-indigo-400", bg: "from-indigo-50 to-indigo-100/60 dark:from-indigo-950/30 dark:to-indigo-950/20", border: "border-indigo-200 dark:border-indigo-800", accent: "bg-indigo-400" },
                    { icon: Users, label: "Active Donors", value: activeDonors, color: "text-amber-600 dark:text-amber-400", bg: "from-amber-50 to-amber-100/60 dark:from-amber-950/30 dark:to-amber-950/20", border: "border-amber-200 dark:border-amber-800", accent: "bg-amber-400" },
                    { icon: ShieldCheck, label: "Volunteers", value: activeVols, color: "text-blue-600 dark:text-blue-400", bg: "from-blue-50 to-blue-100/60 dark:from-blue-950/30 dark:to-blue-950/20", border: "border-blue-200 dark:border-blue-800", accent: "bg-blue-400" },
                    { icon: Heart, label: "People Fed", value: peopleFed, color: "text-pink-600 dark:text-pink-400", bg: "from-pink-50 to-pink-100/60 dark:from-pink-950/30 dark:to-pink-950/20", border: "border-pink-200 dark:border-pink-800", accent: "bg-pink-400" },
                    { icon: Leaf, label: "Waste Reduced", value: `${wastePrevent}kg`, color: "text-green-600 dark:text-green-400", bg: "from-green-50 to-green-100/60 dark:from-green-950/30 dark:to-green-950/20", border: "border-green-200 dark:border-green-800", accent: "bg-green-400" },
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
              </div>

              {/* Pending vs Completed */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-yellow-200 dark:border-yellow-800 bg-gradient-to-br from-yellow-50 to-yellow-100/60 dark:from-yellow-950/30 dark:to-yellow-950/20 p-4 shadow-sm">
                  <div className="h-8 w-8 rounded-lg bg-yellow-400 flex items-center justify-center mb-2 shadow-sm">
                    <Clock className="h-4 w-4 text-white" />
                  </div>
                  <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{pending}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 font-medium">Pending Requests</p>
                </div>
                <div className="rounded-xl border border-green-200 dark:border-green-800 bg-gradient-to-br from-green-50 to-green-100/60 dark:from-green-950/30 dark:to-green-950/20 p-4 shadow-sm">
                  <div className="h-8 w-8 rounded-lg bg-green-500 flex items-center justify-center mb-2 shadow-sm">
                    <CheckCircle2 className="h-4 w-4 text-white" />
                  </div>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">{totalDistributed}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 font-medium">Completed</p>
                </div>
              </div>

              {/* AI Priority Overview */}
              {liveDonations.length > 0 && (
                <Card className="border-2 border-rose-200 dark:border-rose-800 rounded-2xl shadow-sm overflow-hidden">
                  <div className="h-1 bg-gradient-to-r from-rose-400 to-pink-400" />
                  <CardHeader className="pb-2 pt-4">
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded-lg bg-rose-100 dark:bg-rose-950/50 flex items-center justify-center">
                        <Zap className="h-4 w-4 text-rose-500" />
                      </div>
                      <CardTitle className="text-sm">AI Recommendation Overview</CardTitle>
                    </div>
                    <CardDescription>Live donation classification</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-3 gap-2 text-center">
                      {[
                        { label: "High", count: liveDonations.filter(d => d.priorityLevel === "high").length, color: "text-red-600", bg: "bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800" },
                        { label: "Medium", count: liveDonations.filter(d => d.priorityLevel === "medium").length, color: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800" },
                        { label: "Low", count: liveDonations.filter(d => d.priorityLevel === "low").length, color: "text-green-600", bg: "bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800" },
                      ].map((p) => (
                        <div key={p.label} className={`p-3 rounded-xl ${p.bg}`}>
                          <p className={`text-2xl font-bold ${p.color}`}>{p.count}</p>
                          <p className="text-xs text-muted-foreground mt-0.5 font-medium">{p.label}</p>
                        </div>
                      ))}
                    </div>
                    {liveDonations[0] && (
                      <div className="p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 rounded-xl">
                        <p className="text-xs font-bold text-rose-700 dark:text-rose-400 mb-1">⚡ Top AI Recommended</p>
                        <p className="text-sm font-semibold">{liveDonations[0].foodType}</p>
                        <p className="text-xs text-muted-foreground">{liveDonations[0].quantity} • Score: {liveDonations[0].recommendationScore}/100</p>
                        <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{liveDonations[0].recommendationLabel}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Performance Indicators */}
              <Card className="rounded-2xl shadow-sm overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-indigo-400 to-blue-400" />
                <CardHeader className="pb-2 pt-4">
                  <CardTitle className="text-sm font-bold">NGO Performance Indicators</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[
                    { label: "Request fulfilment rate", value: Math.round((totalDistributed / Math.max(totalRequests, 1)) * 100) },
                    { label: "Volunteer mobilisation", value: 88 },
                    { label: "Donor retention rate", value: 76 },
                    { label: "Avg delivery time (score)", value: 91 },
                  ].map((p) => (
                    <div key={p.label}>
                      <div className="flex justify-between text-sm mb-1.5">
                        <span className="text-muted-foreground text-xs font-medium">{p.label}</span>
                        <span className="font-bold text-xs">{p.value}%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${p.value}%`, backgroundColor: p.value >= 80 ? "#22c55e" : BRAND }}
                        />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Charts */}
              <Card className="rounded-2xl shadow-sm overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-[hsl(340,70%,60%)] to-indigo-400" />
                <CardHeader className="pb-2 pt-4">
                  <CardTitle className="text-sm font-bold">Monthly Food Distribution</CardTitle>
                  <CardDescription>Requests received vs meals distributed</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={MONTHLY_DISTRIBUTION}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Bar dataKey="received" fill="#6366f1" radius={[4, 4, 0, 0]} name="Received" />
                      <Bar dataKey="distributed" fill={BRAND} radius={[4, 4, 0, 0]} name="Distributed" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="rounded-2xl shadow-sm overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-amber-400 to-pink-400" />
                <CardHeader className="pb-2 pt-4">
                  <CardTitle className="text-sm font-bold">Request Status Breakdown</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center">
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart margin={{ top: 10, right: 10, bottom: 10, left: 10 }}>
                      <Pie
                        data={REQUEST_STATUS}
                        cx="50%"
                        cy="45%"
                        outerRadius="55%"
                        innerRadius="28%"
                        dataKey="value"
                        labelLine={false}
                        label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                          if (percent < 0.05) return null;
                          const RADIAN = Math.PI / 180;
                          const radius = innerRadius + (outerRadius - innerRadius) * 0.55;
                          const x = cx + radius * Math.cos(-midAngle * RADIAN);
                          const y = cy + radius * Math.sin(-midAngle * RADIAN);
                          return (
                            <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={600}>
                              {`${(percent * 100).toFixed(0)}%`}
                            </text>
                          );
                        }}
                      >
                        {REQUEST_STATUS.map((_, i) => (
                          <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: number, name: string) => [`${value}`, name]} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                      <Legend layout="horizontal" verticalAlign="bottom" align="center" iconType="circle" iconSize={10} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="rounded-2xl shadow-sm overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-green-400 to-emerald-400" />
                <CardHeader className="pb-2 pt-4">
                  <CardTitle className="text-sm font-bold">Food Waste Prevention Trend (kg)</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={180}>
                    <AreaChart data={WASTE_TREND}>
                      <defs>
                        <linearGradient id="ngoWasteGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#22c55e" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                      <Area type="monotone" dataKey="prevented" stroke="#22c55e" fill="url(#ngoWasteGrad)" strokeWidth={2} name="kg prevented" />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card className="rounded-2xl shadow-sm overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-blue-400 to-cyan-400" />
                <CardHeader className="pb-2 pt-4">
                  <CardTitle className="text-sm font-bold">Recent Donation Activity</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {RECENT_ACTIVITY.map((a) => (
                    <div key={a.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-xl border border-border/50">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                          <Package className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold leading-tight">{a.item}</p>
                          <p className="text-xs text-muted-foreground">{a.donor} • {a.qty}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${STATUS_COLORS[a.status] ?? ""}`}>{a.status}</span>
                        <p className="text-xs text-muted-foreground mt-0.5">{a.time}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Volunteer Leaderboard */}
              <Card className="rounded-2xl shadow-sm overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-yellow-400 to-orange-400" />
                <CardHeader className="pb-2 pt-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-bold">Top Volunteers</CardTitle>
                    <Badge variant="outline" className="text-xs">This Month</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  {VOLUNTEER_LEADERBOARD.map((v) => (
                    <div key={v.rank} className="flex items-center gap-3 p-2.5 rounded-xl bg-muted/40 border border-border/30">
                      <span className="text-lg">{v.badge}</span>
                      <div className="flex-1">
                        <p className="text-sm font-semibold">{v.name}</p>
                        <p className="text-xs text-muted-foreground">{v.deliveries} deliveries</p>
                      </div>
                      <span className="text-xs font-bold text-primary">#{v.rank}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Impact Strip */}
              <div className="rounded-2xl bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/20 border border-green-200 dark:border-green-800 p-4 shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                  <Leaf className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-bold text-green-800 dark:text-green-300">NGO Impact This Month</span>
                </div>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div>
                    <p className="text-xl font-bold text-green-700 dark:text-green-400">{wastePrevent}kg</p>
                    <p className="text-xs text-green-600 dark:text-green-500">Waste Saved</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-green-700 dark:text-green-400">{peopleFed}</p>
                    <p className="text-xs text-green-600 dark:text-green-500">People Fed</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-green-700 dark:text-green-400">~{Math.round(wastePrevent * 0.6)}kg</p>
                    <p className="text-xs text-green-600 dark:text-green-500">CO₂ Saved</p>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* ── AVAILABLE DONATIONS TAB ── */}
          <TabsContent value="available">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Available Donations</h2>
                <Button variant="ghost" size="sm" onClick={fetchAll} className="h-8 rounded-xl text-xs gap-1">
                  <RefreshCw className="h-3.5 w-3.5" />Refresh
                </Button>
              </div>

              {/* Priority Filter */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Filter className="h-3.5 w-3.5" />
                  <span className="font-semibold">Filter by priority</span>
                </div>
                <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {(["all", "high", "medium", "low"] as PriorityFilter[]).map((f) => (
                    <button
                      key={f}
                      onClick={() => setPriorityFilter(f)}
                      className={`text-xs px-3.5 py-1.5 rounded-full font-semibold border transition-all whitespace-nowrap shrink-0 ${
                        priorityFilter === f
                          ? f === "high" ? "bg-red-500 text-white border-red-500 shadow-sm"
                            : f === "medium" ? "bg-amber-500 text-white border-amber-500 shadow-sm"
                            : f === "low" ? "bg-green-500 text-white border-green-500 shadow-sm"
                            : "bg-foreground text-background border-foreground shadow-sm"
                          : "bg-background text-muted-foreground border-border hover:border-foreground"
                      }`}
                    >
                      {f === "all" ? "All Donations" : `${f.charAt(0).toUpperCase() + f.slice(1)} Priority`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <SortDesc className="h-3.5 w-3.5" />
                <span>Sorted by AI Recommendation Score</span>
              </div>

              {displayDonations.filter(d => !processedIds[d.id]).map((d) => {
                const isExpiring = (new Date(d.expiryTime).getTime() - Date.now()) / (1000 * 60 * 60) < 3;
                const acceptLoading = actionLoading === d.id + "-accept";
                const declineLoading = actionLoading === d.id + "-decline";
                const pickupLoading = actionLoading === d.id + "-pickup";
                return (
                  <Card key={d.id} className={`rounded-2xl shadow-sm overflow-hidden transition-all duration-200 ${
                    d.priorityLevel === "high" ? "border-2 border-red-300 dark:border-red-700"
                    : d.priorityLevel === "medium" ? "border-2 border-amber-300 dark:border-amber-700"
                    : "border border-border"
                  }`}>
                    {/* Priority color strip */}
                    <div className={`h-1.5 ${
                      d.priorityLevel === "high" ? "bg-gradient-to-r from-red-500 to-rose-500"
                      : d.priorityLevel === "medium" ? "bg-gradient-to-r from-amber-400 to-yellow-400"
                      : "bg-gradient-to-r from-green-400 to-emerald-400"
                    }`} />
                    {/* Food image */}
                    <div className="relative w-full overflow-hidden" style={{ height: "160px" }}>
                      <img
                        src={getFoodImage(d.foodType, d.id)}
                        alt={d.foodType}
                        className="absolute inset-0 w-full h-full object-cover object-center"
                      />
                      {/* Overlay badges on image */}
                      <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                        {d.recommendationLabel === "Recommended for Immediate Pickup" && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-rose-600/90 text-white font-bold backdrop-blur-sm flex items-center gap-1">
                            <Zap className="h-3 w-3" />Recommended
                          </span>
                        )}
                        {isExpiring && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-orange-600/90 text-white font-semibold backdrop-blur-sm">⏰ Expiring Soon</span>
                        )}
                        {d.isEmergency && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-red-600/90 text-white font-bold backdrop-blur-sm">🚨 EMERGENCY</span>
                        )}
                      </div>
                      {/* AI Score badge */}
                      <div className="absolute top-2 right-2">
                        <div className={`px-2.5 py-1 rounded-xl backdrop-blur-sm text-white text-center shadow-md ${
                          (d.recommendationScore ?? 0) >= 70 ? "bg-rose-600/90"
                          : (d.recommendationScore ?? 0) >= 40 ? "bg-blue-600/90"
                          : "bg-green-600/90"
                        }`}>
                          <p className="text-xs font-medium leading-none opacity-80">AI Score</p>
                          <p className="text-lg font-bold leading-tight">{d.recommendationScore ?? 0}</p>
                        </div>
                      </div>
                    </div>
                    <CardHeader className="pb-2 pt-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap mb-1.5">
                            {d.priorityLevel && (
                              <span className={`text-xs px-2 py-0.5 rounded-full font-bold border ${PRIORITY_COLORS[d.priorityLevel]}`}>
                                {d.priorityLevel === "high" ? "🔴 HIGH" : d.priorityLevel === "medium" ? "🟡 MEDIUM" : "🟢 LOW"} PRIORITY
                              </span>
                            )}
                          </div>
                          <CardTitle className="text-base leading-snug">{d.foodType}</CardTitle>
                          <CardDescription className="mt-0.5">{d.quantity} • {d.location}</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3 pt-0">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded-lg px-3 py-2">
                        <Clock className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                        <span>Expires: {new Date(d.expiryTime).toLocaleString()}</span>
                      </div>
                      {d.recommendationLabel && (
                        <p className="text-xs text-muted-foreground italic px-1">💡 {d.recommendationLabel}</p>
                      )}
                      {d.priorityLevel === "high" && (
                        <div className="p-2.5 bg-red-50 dark:bg-red-950/30 rounded-xl flex items-center gap-2 border border-red-200 dark:border-red-800">
                          <AlertTriangle className="h-3.5 w-3.5 text-red-600 shrink-0" />
                          <span className="text-xs font-semibold text-red-700 dark:text-red-400">Urgent Pickup Required</span>
                        </div>
                      )}
                      <div className="grid grid-cols-3 gap-2 pt-1">
                        <Button
                          size="sm"
                          onClick={() => handleAccept(d.id)}
                          disabled={!!actionLoading}
                          className="text-xs rounded-xl bg-gradient-to-br from-[hsl(340,70%,60%)] to-[hsl(340,80%,50%)] hover:from-[hsl(340,70%,55%)] hover:to-[hsl(340,80%,45%)] shadow-sm"
                        >
                          {acceptLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : "✅ Accept"}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openDeclineModal(d.id, d.foodType)}
                          disabled={!!actionLoading}
                          className="text-xs rounded-xl border-red-300 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                        >
                          {declineLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : "❌ Decline"}
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleRequestPickup(d.id)}
                          disabled={!!actionLoading}
                          className="text-xs rounded-xl"
                        >
                          {pickupLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <><Truck className="h-3 w-3 mr-1" />Pickup</>}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
              {displayDonations.filter(d => !processedIds[d.id]).length === 0 && (
                <Card className="rounded-2xl shadow-sm">
                  <CardContent className="pt-10 pb-10 text-center">
                    <div className="h-16 w-16 rounded-2xl bg-green-100 dark:bg-green-950/30 flex items-center justify-center mx-auto mb-4">
                      <CheckCircle2 className="h-8 w-8 text-green-500" />
                    </div>
                    <p className="text-sm font-semibold">All caught up!</p>
                    <p className="text-xs text-muted-foreground mt-1">No more available donations to review right now.</p>
                    <Button variant="outline" size="sm" className="mt-4 text-xs rounded-xl" onClick={fetchAll}>
                      <RefreshCw className="h-3.5 w-3.5 mr-1.5" />Refresh
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* ── REQUESTED DONATIONS TAB ── */}
          <TabsContent value="requested">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Requested Donations</h2>
                <Button variant="ghost" size="sm" onClick={fetchAll} className="h-8 rounded-xl text-xs gap-1">
                  <RefreshCw className="h-3.5 w-3.5" />Refresh
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">Track donations you have accepted through their full lifecycle.</p>

              {displayAccepted.length === 0 ? (
                <Card className="rounded-2xl shadow-sm">
                  <CardContent className="pt-10 pb-10 text-center">
                    <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                      <Package className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <p className="text-sm font-semibold text-muted-foreground">No requested donations yet</p>
                    <p className="text-xs text-muted-foreground mt-1">Browse available donations and accept them</p>
                  </CardContent>
                </Card>
              ) : (
                displayAccepted.map((d) => (
                  <Card key={d.id} className={`rounded-2xl shadow-sm overflow-hidden ${
                    d.priorityLevel === "high" ? "border-l-4 border-l-red-500"
                    : d.priorityLevel === "medium" ? "border-l-4 border-l-amber-500"
                    : "border-l-4 border-l-green-500"
                  }`}>
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <CardTitle className="text-base">{d.foodType}</CardTitle>
                          <CardDescription className="mt-0.5">{d.quantity} • {d.location}</CardDescription>
                        </div>
                        <StatusBadge status={d.status ?? "accepted"} />
                      </div>
                      <DonationLifecycle status={d.status ?? "accepted"} />
                    </CardHeader>
                    <CardContent className="space-y-3 pt-0">
                      {/* Volunteer info */}
                      <div className="p-3 bg-muted/50 rounded-xl flex items-center justify-between border border-border/50">
                        <div className="flex items-center gap-2.5">
                          <div className="h-8 w-8 rounded-lg bg-blue-100 dark:bg-blue-950/30 flex items-center justify-center">
                            <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div>
                            <p className="text-xs font-semibold">{d.volunteerAssigned || d.volunteerId ? "Volunteer Assigned" : "Waiting for Volunteer"}</p>
                            {d.volunteerId && <p className="text-xs text-muted-foreground">ID: {d.volunteerId.slice(0, 8)}...</p>}
                          </div>
                        </div>
                        {!d.volunteerId && volunteers.length > 0 && (
                          <Button size="sm" variant="outline" className="text-xs h-7 rounded-lg" onClick={() => handleAssignVolunteer(d.id, volunteers[0].id)}>
                            Assign
                          </Button>
                        )}
                      </div>
                      {/* Action buttons */}
                      <div className="grid grid-cols-2 gap-2">
                        {(d.status === "accepted" || d.status === "pickup_requested" || d.status === "picked_up") && (
                          <Button size="sm" variant="outline" onClick={() => handleMarkDelivered(d.id)} className="text-xs rounded-xl">
                            <CheckCircle2 className="h-3.5 w-3.5 mr-1" />Mark Received
                          </Button>
                        )}
                        {d.status === "delivered" && (
                          <Button size="sm" onClick={() => handleMarkDistributed(d.id)} className="text-xs col-span-2 rounded-xl bg-gradient-to-br from-[hsl(340,70%,60%)] to-[hsl(340,80%,50%)]">
                            <Heart className="h-3.5 w-3.5 mr-1" />Mark Distributed
                          </Button>
                        )}
                        {d.status === "accepted" && (
                          <Button size="sm" variant="secondary" onClick={() => handleRequestPickup(d.id)} className="text-xs rounded-xl">
                            <Truck className="h-3.5 w-3.5 mr-1" />Request Pickup
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* ── FOOD REQUESTS TAB ── */}
          <TabsContent value="requests">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">My Food Requests</h2>
                <Button size="sm" onClick={() => setShowRequestForm(v => !v)} className="h-8 rounded-xl text-xs bg-gradient-to-br from-[hsl(340,70%,60%)] to-[hsl(340,80%,50%)] shadow-sm">
                  <Plus className="h-3.5 w-3.5 mr-1" />New Request
                </Button>
              </div>

              {showRequestForm && <FoodRequestForm onSubmit={handleSubmitFoodRequest} onCancel={() => setShowRequestForm(false)} />}

              {/* Scheduled / Recurring */}
              <Card className="rounded-2xl shadow-sm overflow-hidden border-dashed border-blue-300 dark:border-blue-700">
                <div className="h-1 bg-gradient-to-r from-blue-400 to-cyan-400" />
                <CardHeader className="pb-2 pt-4">
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-lg bg-blue-100 dark:bg-blue-950/30 flex items-center justify-center">
                      <Calendar className="h-4 w-4 text-blue-500" />
                    </div>
                    <CardTitle className="text-sm">Scheduled Donation Requests</CardTitle>
                  </div>
                  <CardDescription>Recurring needs are auto-generated</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {[
                      { label: "50 meals every Friday", freq: "Weekly", next: "Fri, 8 PM" },
                      { label: "Daily shelter meal support", freq: "Daily", next: "Tomorrow 7 AM" },
                    ].map((s, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-950/30 rounded-xl border border-blue-200 dark:border-blue-800">
                        <div>
                          <p className="text-sm font-semibold">{s.label}</p>
                          <p className="text-xs text-muted-foreground">Repeats: {s.freq} • Next: {s.next}</p>
                        </div>
                        <Badge variant="outline" className="text-xs rounded-full">{s.freq}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* All requests */}
              {displayRequests.map((req) => (
                <Card key={req.id} className={`rounded-2xl shadow-sm overflow-hidden ${req.priorityLevel === "high" ? "border-2 border-red-300 dark:border-red-700" : "border border-border"}`}>
                  {req.priorityLevel === "high" && <div className="h-1 bg-gradient-to-r from-red-500 to-rose-500" />}
                  <CardHeader className="pb-2 pt-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap mb-1.5">
                          {req.isEmergency && <Badge className="bg-red-600 text-white text-xs rounded-full">🚨 Emergency</Badge>}
                          {req.isRecurring && <Badge variant="outline" className="text-xs rounded-full">{req.repeatType}</Badge>}
                          <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${STATUS_COLORS[req.requestStatus] ?? "bg-muted text-muted-foreground"}`}>{req.requestStatus}</span>
                        </div>
                        <CardTitle className="text-base">{req.mealsNeeded} meals – {req.foodType}</CardTitle>
                        <CardDescription className="mt-0.5">{req.location}</CardDescription>
                      </div>
                      <Badge variant={req.priorityLevel === "high" ? "destructive" : "secondary"} className="text-xs shrink-0 rounded-full">
                        {req.priorityLevel}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2 pt-0">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded-lg px-3 py-2">
                      <Clock className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                      <span>Required before: {new Date(req.requiredBefore).toLocaleString()}</span>
                    </div>
                    {req.notes && <p className="text-xs text-muted-foreground italic px-1">📝 {req.notes}</p>}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* ── NEARBY DONORS TAB ── */}
          <TabsContent value="nearby">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Nearby Donors & Restaurants</h2>
              </div>

              {/* Filter row */}
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {([["closest", "📍 Closest"], ["quantity", "📦 Quantity"], ["expiring", "⏰ Expiring"], ["priority", "🔴 Priority"]] as [typeof donorFilter, string][]).map(([f, label]) => (
                  <button
                    key={f}
                    onClick={() => setDonorFilter(f)}
                    className={`text-xs px-3.5 py-1.5 rounded-full whitespace-nowrap font-semibold border transition-all shrink-0 ${
                      donorFilter === f
                        ? "bg-foreground text-background border-foreground shadow-sm"
                        : "bg-background text-muted-foreground border-border hover:border-foreground"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {nearbyDonors.map((donor) => (
                <Card key={donor.id} className="rounded-2xl shadow-sm overflow-hidden">
                  <div className="h-1 bg-gradient-to-r from-[hsl(340,70%,60%)] to-[hsl(340,80%,50%)]" />
                  <CardHeader className="pb-2 pt-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-[hsl(340,70%,90%)] to-[hsl(340,70%,80%)] dark:from-[hsl(340,40%,20%)] dark:to-[hsl(340,40%,15%)] flex items-center justify-center text-xl shadow-sm shrink-0">
                          {donor.donorType === "restaurant" ? "🍽️" : "🏠"}
                        </div>
                        <div>
                          <CardTitle className="text-base">{donor.organizationName ?? donor.name}</CardTitle>
                          <CardDescription className="text-xs mt-0.5">
                            {donor.donorType === "restaurant" ? "Restaurant / Hotel" : "Home Donor"} • {donor.distance ?? "~2 km"}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs text-muted-foreground">Active</p>
                        <p className="text-2xl font-bold text-primary">{donor.activeDonations}</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-xs text-muted-foreground mb-3">{donor.rating ?? "⭐⭐⭐⭐"} Frequent Donor</p>
                    <div className="grid grid-cols-3 gap-2">
                      <Button size="sm" className="text-xs rounded-xl bg-gradient-to-br from-[hsl(340,70%,60%)] to-[hsl(340,80%,50%)] shadow-sm" onClick={() => handleSendRequest(donor.name)}>
                        📨 Request
                      </Button>
                      <Button size="sm" variant="outline" className="text-xs rounded-xl" onClick={() => handleContactDonor(donor.name)}>
                        <Phone className="h-3 w-3 mr-1" />Contact
                      </Button>
                      <Button size="sm" variant="secondary" className="text-xs rounded-xl" onClick={() => handleRequestPickup("mock")}>
                        <Truck className="h-3 w-3 mr-1" />Pickup
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* ── EMERGENCY TAB ── */}
          <TabsContent value="emergency">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-red-100 dark:bg-red-950/30 flex items-center justify-center">
                  <AlertCircle className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Emergency Food Requests</h2>
                  <p className="text-xs text-muted-foreground">Disaster relief, shelter shortages, and hunger emergencies.</p>
                </div>
              </div>

              {displayEmergency.map((req) => (
                <Card key={req.id} className="rounded-2xl shadow-md overflow-hidden border-2 border-red-400 dark:border-red-600">
                  <div className="h-2 bg-gradient-to-r from-red-600 to-rose-600" />
                  <CardHeader className="pb-2 pt-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap mb-1.5">
                          <Badge className="bg-red-600 text-white text-xs rounded-full">🚨 Emergency</Badge>
                          <Badge variant="destructive" className="text-xs rounded-full">{req.emergencyLevel ?? "CRITICAL"}</Badge>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${STATUS_COLORS[req.requestStatus] ?? "bg-muted text-muted-foreground"}`}>{req.requestStatus}</span>
                        </div>
                        <CardTitle className="text-base text-red-700 dark:text-red-400">{req.mealsNeeded} meals urgently needed</CardTitle>
                        <CardDescription className="mt-0.5">{req.foodType} • {req.location}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3 pt-0">
                    <div className="flex items-center gap-2 text-xs text-red-600 dark:text-red-400 font-semibold bg-red-50 dark:bg-red-950/30 rounded-lg px-3 py-2">
                      <Clock className="h-3.5 w-3.5 shrink-0" />
                      <span>Required by: {new Date(req.requiredBefore).toLocaleString()}</span>
                    </div>
                    {req.notes && (
                      <div className="p-3 bg-red-50 dark:bg-red-950/30 rounded-xl text-xs text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800">
                        📝 {req.notes}
                      </div>
                    )}
                    <div className="p-3 bg-orange-50 dark:bg-orange-950/30 rounded-xl border border-orange-200 dark:border-orange-800">
                      <p className="text-xs font-bold text-orange-700 dark:text-orange-400">🚨 Urgent Pickup Needed</p>
                      <p className="text-xs text-orange-600 dark:text-orange-500 mt-0.5">Volunteers being notified. Emergency priority routing active.</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Button size="sm" className="text-xs rounded-xl bg-red-600 hover:bg-red-700 shadow-sm" onClick={() => showToast("🚨 Emergency donations being solicited!")}>
                        Donate Food
                      </Button>
                      <Button size="sm" variant="outline" className="text-xs rounded-xl border-red-300 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30" onClick={() => showToast("📞 Contacting NGO emergency line...")}>
                        Contact NGO
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {/* Info card */}
              <Card className="rounded-2xl bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800 shadow-sm overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-amber-400 to-yellow-400" />
                <CardHeader className="pb-2 pt-4">
                  <CardTitle className="text-sm font-bold text-amber-800 dark:text-amber-400">About Emergency Requests</CardTitle>
                </CardHeader>
                <CardContent className="space-y-1.5 text-xs text-amber-700 dark:text-amber-500">
                  <p className="flex items-center gap-2"><span className="text-amber-500">•</span> Emergency requests appear at top of all volunteer feeds</p>
                  <p className="flex items-center gap-2"><span className="text-amber-500">•</span> Volunteers are notified immediately via real-time alerts</p>
                  <p className="flex items-center gap-2"><span className="text-amber-500">•</span> Emergency donations get highest routing priority</p>
                  <p className="flex items-center gap-2"><span className="text-amber-500">•</span> Suitable for: disaster relief, shelter shortages, hunger crises</p>
                </CardContent>
              </Card>

              <Button className="w-full rounded-xl bg-red-600 hover:bg-red-700 shadow-sm" onClick={() => { setShowRequestForm(true); setActiveTab("requests"); }}>
                <Plus className="h-4 w-4 mr-2" />Create Emergency Request
              </Button>
            </div>
          </TabsContent>

          {/* ── MAP TAB ── */}
          <TabsContent value="map">
            <div className="space-y-3">
              <h2 className="text-lg font-bold">Live Map View</h2>
              <div className="rounded-2xl overflow-hidden shadow-sm border border-border">
                <MapView markers={[
                  { id: "1", lat: 40.7128, lng: -74.006, type: "donation", title: "Fresh Food" },
                  { id: "2", lat: 40.758, lng: -73.9855, type: "ngo", title: "Community Center" },
                  { id: "3", lat: 40.7489, lng: -73.968, type: "donation", title: "Restaurant Donation" },
                ]} />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-md border-t border-border z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="flex items-center justify-around max-w-md mx-auto px-2 py-2">
          {NAV_TABS.map(({ id, label, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`relative flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all duration-200 min-w-[52px] ${
                  isActive ? "text-white" : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                }`}
              >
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
