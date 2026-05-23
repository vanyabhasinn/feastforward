import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Package, TrendingUp, Users, Award, Calendar, Trophy, Zap, Star, MapPin, Clock } from "lucide-react";
import { useWebSocket } from "@/hooks/useWebSocket";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";

const BRAND = "hsl(340,70%,75%)";
const CHART_COLORS = [BRAND, "#6366f1", "#22c55e", "#f59e0b"];

const MONTHLY_ACTIVITY = [
  { month: "Jul", pickups: 8,  hours: 12 },
  { month: "Aug", pickups: 12, hours: 18 },
  { month: "Sep", pickups: 10, hours: 15 },
  { month: "Oct", pickups: 15, hours: 22 },
  { month: "Nov", pickups: 12, hours: 19 },
  { month: "Dec", pickups: 8,  hours: 13 },
];

const DELIVERY_DISTRIBUTION = [
  { name: "Completed", value: 47 },
  { name: "In Progress", value: 3 },
  { name: "Scheduled", value: 6 },
];

const monthlyBreakdown = [
  { month: "August",    pickups: 12, meals: 298 },
  { month: "September", pickups: 15, meals: 391 },
  { month: "October",   pickups: 12, meals: 400 },
  { month: "November",  pickups: 8,  meals: 156 },
];

const achievements = [
  { id: "1", title: "First 10 Pickups",  description: "Completed first 10 successful deliveries", date: "Oct 15, 2024", Icon: Trophy },
  { id: "2", title: "Speed Demon",       description: "Completed 5 deliveries in one day",         date: "Oct 28, 2024", Icon: Zap },
  { id: "3", title: "Community Hero",    description: "Reached 1,000 meals delivered milestone",   date: "Nov 5, 2024",  Icon: Star },
];

// Smart computed values
const TOTAL_PICKUPS    = 47;
const TOTAL_DELIVERIES = 44;
const TOTAL_HOURS      = 83;
const TOTAL_KM         = 312;
const FAMILIES_HELPED  = Math.round(TOTAL_DELIVERIES * 1.4); // avg family size ~1.4 portions
const IMPACT_SCORE     = 9.4;

export default function Impact() {
  const [wsConnected, setWsConnected] = useState(false);
  useWebSocket((event) => { if (event === "connected") setWsConnected(true); });

  const stats = [
    { title: "Total Pickups",      value: TOTAL_PICKUPS,    description: "Food pickups completed",   icon: Package,  change: "+8 this month" },
    { title: "Deliveries Done",    value: TOTAL_DELIVERIES, description: "Deliveries completed",     icon: TrendingUp, change: "+6 this month" },
    { title: "Hours Volunteered",  value: TOTAL_HOURS,      description: "Service hours",            icon: Calendar, change: "+12 this month" },
    { title: "Impact Score",       value: IMPACT_SCORE,     description: "Community rating",         icon: Award,    change: "Top 10% volunteer" },
  ];

  // Progress bars for service performance
  const performance = [
    { label: "On-time pickups",     value: 94 },
    { label: "Delivery success",    value: 98 },
    { label: "Donor satisfaction",  value: 91 },
    { label: "Response rate",       value: 88 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Volunteer Analytics</h1>
          <p className="text-muted-foreground">Your activity, performance & community impact</p>
        </div>
        {wsConnected && <span className="text-xs text-green-600 flex items-center gap-1 mt-1">● Live</span>}
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.title}>
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{s.title}</CardTitle>
              <s.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{s.value}</div>
              <p className="text-xs text-muted-foreground mb-2">{s.description}</p>
              <Badge variant="outline" className="text-xs"><TrendingUp className="h-3 w-3 mr-1" />{s.change}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Smart Impact Row */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="bg-[hsl(340,70%,75%)] border-[hsl(340,70%,75%)]">
          <CardHeader className="pb-1 pt-3 px-3">
            <div className="flex items-center gap-1"><Users className="h-4 w-4 text-gray-700" /><CardTitle className="text-2xl font-bold text-gray-800">~{FAMILIES_HELPED}</CardTitle></div>
            <CardDescription className="text-gray-700 text-xs">Approx Families Helped</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-1 pt-3 px-3">
            <div className="flex items-center gap-1"><MapPin className="h-4 w-4 text-primary" /><CardTitle className="text-2xl font-bold">{TOTAL_KM} km</CardTitle></div>
            <CardDescription className="text-xs">Distance Covered</CardDescription>
          </CardHeader>
        </Card>
      </div>

      {/* Line Chart – Monthly Activity */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Monthly Volunteer Activity</CardTitle>
          <CardDescription>Pickups & service hours over time</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={MONTHLY_ACTIVITY}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="pickups" stroke={BRAND}     strokeWidth={2} dot={{ r: 4 }} name="Pickups" />
              <Line type="monotone" dataKey="hours"   stroke="#6366f1"   strokeWidth={2} dot={{ r: 4 }} name="Hours" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Pie Chart – Delivery Status */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Deliveries Overview</CardTitle>
          <CardDescription>Completed vs in-progress vs scheduled</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={DELIVERY_DISTRIBUTION} cx="50%" cy="50%" outerRadius={70} dataKey="value"
                label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                {DELIVERY_DISTRIBUTION.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Progress Analytics – Service Performance */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Service Performance</CardTitle>
          <CardDescription>Key performance indicators</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {performance.map((p) => (
            <div key={p.label}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-muted-foreground">{p.label}</span>
                <span className="font-semibold">{p.value}%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{ width: `${p.value}%`, backgroundColor: p.value >= 90 ? "#22c55e" : BRAND }} />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Achievements */}
      <Card>
        <CardHeader className="gap-1 space-y-0">
          <CardTitle>Recent Achievements</CardTitle>
          <CardDescription>Milestones you've unlocked</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {achievements.map(({ id, title, description, date, Icon }) => (
            <div key={id} className="flex items-start gap-3 p-3 rounded-md border">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-muted-foreground">{description}</p>
                <p className="text-xs text-muted-foreground mt-1">Earned {date}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Monthly Breakdown */}
      <Card>
        <CardHeader className="gap-1 space-y-0">
          <CardTitle>Monthly Breakdown</CardTitle>
          <CardDescription>Your volunteer activity over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {monthlyBreakdown.map((m) => (
              <div key={m.month} className="flex items-center justify-between p-3 rounded-md border">
                <div>
                  <p className="font-medium">{m.month}</p>
                  <p className="text-sm text-muted-foreground">{m.pickups} pickups • {m.meals} meals</p>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold">{m.pickups}</div>
                  <div className="text-xs text-muted-foreground">deliveries</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
