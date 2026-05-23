import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Truck, Zap, Star, TrendingUp } from "lucide-react";

const LEADERBOARD = [
  { rank: 1, name: "Arjun Mehta", deliveries: 31, meals: 248, rating: 4.9, badge: "🏆", type: "Student", streak: 7 },
  { rank: 2, name: "Priya Sharma", deliveries: 27, meals: 216, rating: 4.8, badge: "🥈", type: "Individual", streak: 5 },
  { rank: 3, name: "Rahul Verma", deliveries: 24, meals: 192, rating: 4.7, badge: "🥉", type: "Student", streak: 4 },
  { rank: 4, name: "Sneha Patel", deliveries: 19, meals: 152, rating: 4.6, badge: "⭐", type: "Individual", streak: 3 },
  { rank: 5, name: "Karan Gupta", deliveries: 16, meals: 128, rating: 4.5, badge: "⭐", type: "Student", streak: 2 },
  { rank: 6, name: "Meena Joshi", deliveries: 14, meals: 112, rating: 4.4, badge: "⭐", type: "Individual", streak: 1 },
  { rank: 7, name: "Dev Singh", deliveries: 12, meals: 96, rating: 4.3, badge: "⭐", type: "Student", streak: 1 },
];

const PERFORMANCE_STATS = [
  { label: "Total Active Volunteers", value: "42", icon: Truck, color: "text-[hsl(34,90%,42%)]" },
  { label: "Meals Delivered This Month", value: "1,248", icon: Zap, color: "text-green-500" },
  { label: "Avg Deliveries / Volunteer", value: "18", icon: TrendingUp, color: "text-indigo-500" },
  { label: "Top Rating", value: "4.9 ⭐", icon: Star, color: "text-yellow-500" },
];

export default function Leaderboard() {
  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Trophy className="h-6 w-6 text-yellow-500" />
          Volunteer Leaderboard
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Top performing volunteers this month</p>
      </div>

      {/* Performance Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {PERFORMANCE_STATS.map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardHeader className="pb-1 pt-3 px-3">
              <div className="flex items-center gap-1">
                <Icon className={`h-4 w-4 ${color}`} />
                <CardTitle className={`text-xl font-bold ${color}`}>{value}</CardTitle>
              </div>
              <CardDescription className="text-xs">{label}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>

      {/* Podium – Top 3 */}
      <Card className="bg-gradient-to-b from-yellow-50 to-background dark:from-yellow-950/20">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Trophy className="h-4 w-4 text-yellow-500" />
            This Month's Top 3
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end justify-center gap-6 py-2">
            {/* 2nd */}
            <div className="text-center">
              <div className="h-16 w-16 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center mx-auto text-3xl mb-2">🥈</div>
              <p className="text-sm font-bold">{LEADERBOARD[1].name.split(" ")[0]}</p>
              <p className="text-xs text-muted-foreground">{LEADERBOARD[1].deliveries} deliveries</p>
              <Badge variant="outline" className="text-xs mt-1">{LEADERBOARD[1].type}</Badge>
            </div>
            {/* 1st */}
            <div className="text-center -translate-y-4">
              <div className="h-20 w-20 rounded-full bg-yellow-200 dark:bg-yellow-800/40 flex items-center justify-center mx-auto text-4xl mb-2 border-2 border-yellow-400">🏆</div>
              <p className="text-sm font-bold">{LEADERBOARD[0].name.split(" ")[0]}</p>
              <p className="text-xs text-muted-foreground">{LEADERBOARD[0].deliveries} deliveries</p>
              <Badge className="bg-yellow-500 text-white text-xs mt-1">{LEADERBOARD[0].type}</Badge>
            </div>
            {/* 3rd */}
            <div className="text-center">
              <div className="h-16 w-16 rounded-full bg-orange-200 dark:bg-orange-900/30 flex items-center justify-center mx-auto text-3xl mb-2">🥉</div>
              <p className="text-sm font-bold">{LEADERBOARD[2].name.split(" ")[0]}</p>
              <p className="text-xs text-muted-foreground">{LEADERBOARD[2].deliveries} deliveries</p>
              <Badge variant="outline" className="text-xs mt-1">{LEADERBOARD[2].type}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Full Rankings Table */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Full Rankings</CardTitle>
          <CardDescription>Sorted by deliveries completed this month</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {LEADERBOARD.map(v => (
            <div
              key={v.rank}
              className={`flex items-center gap-3 p-3 rounded-lg ${
                v.rank === 1
                  ? "bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800"
                  : v.rank <= 3
                  ? "bg-muted/60"
                  : "bg-muted/30"
              }`}
            >
              <span className="text-xl w-8 text-center shrink-0">{v.badge}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-semibold">{v.name}</p>
                  <Badge variant="outline" className="text-xs">{v.type}</Badge>
                  {v.streak > 1 && (
                    <span className="text-xs text-orange-500 font-medium">🔥 {v.streak} day streak</span>
                  )}
                </div>
                <div className="flex items-center gap-4 mt-1">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Truck className="h-3 w-3" /> {v.deliveries} deliveries
                  </span>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Zap className="h-3 w-3" /> {v.meals} meals
                  </span>
                  <span className="text-xs text-yellow-600 font-medium">⭐ {v.rating}</span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs text-muted-foreground">Rank</p>
                <p className="text-xl font-bold">#{v.rank}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
