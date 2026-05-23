import { useState } from "react";
import { ChevronDown, ChevronUp, Phone, Mail, AlertCircle, BookOpen, MessageSquare, Flag } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MobileNav } from "@/components/MobileNav";

const FAQ_ITEMS = [
  {
    q: "How do I donate food?",
    a: "Register as a Donor, go to your dashboard, and click 'Add Donation'. Fill in the food type, quantity, pickup location, and expiry time. Nearby NGOs will be notified instantly.",
  },
  {
    q: "How does an NGO accept a donation?",
    a: "NGOs see available donations in their dashboard under the 'Available' tab. They can Accept, Decline (with a reason), or Request Pickup directly from each donation card.",
  },
  {
    q: "What food types can be donated?",
    a: "Cooked meals, packaged food, fresh produce, bread & bakery items, and beverages are all accepted. Please ensure food is safe for consumption and within expiry.",
  },
  {
    q: "How do volunteers get assigned?",
    a: "After an NGO accepts a donation and requests pickup, nearby volunteers are automatically notified. A volunteer can then accept the pickup task from their dashboard.",
  },
  {
    q: "Can I track my donation?",
    a: "Yes! After donating, visit your dashboard to see the real-time status: Available → Accepted → Pickup Requested → Picked Up → Delivered → Distributed.",
  },
  {
    q: "What if my donation is declined?",
    a: "The NGO will provide a reason. Your donation will return to available status so other NGOs can accept it. You will be notified via the app.",
  },
];

const NGO_GUIDE = [
  { step: "1", title: "Browse Available Donations", desc: "Open the 'Available' tab to see all nearby donations sorted by AI recommendation score." },
  { step: "2", title: "Accept or Decline", desc: "Accept donations you can accommodate. If declining, provide a brief reason to help donors improve." },
  { step: "3", title: "Request Pickup", desc: "After accepting, tap 'Request Pickup' to notify nearby volunteers for collection." },
  { step: "4", title: "Track & Distribute", desc: "Follow the donation lifecycle in the 'Requested' tab. Mark as Received then Distributed when done." },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        className="w-full flex items-center justify-between p-3 text-left hover:bg-muted/50 transition-colors"
        onClick={() => setOpen(v => !v)}
      >
        <span className="text-sm font-medium pr-2">{q}</span>
        {open ? <ChevronUp className="h-4 w-4 shrink-0 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />}
      </button>
      {open && (
        <div className="px-3 pb-3 text-xs text-muted-foreground leading-relaxed border-t border-border pt-2">
          {a}
        </div>
      )}
    </div>
  );
}

export default function HelpPage() {
  const handleContactSupport = () => {
    alert("Opening support chat... (Feature: in-app messaging to support team)");
  };

  const handleReportIssue = () => {
    alert("Opening issue reporter... (Feature: submit bug report or complaint)");
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-border px-4 py-3">
        <div>
          <h1 className="font-bold text-lg leading-tight">Help & Support</h1>
          <p className="text-xs text-muted-foreground">FAQs, guides, and contact options</p>
        </div>
      </header>

      <main className="px-4 py-4 space-y-5">

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <Button
            className="h-auto py-3 flex flex-col gap-1.5 text-xs font-medium"
            onClick={handleContactSupport}
          >
            <MessageSquare className="h-5 w-5" />
            Contact Support
          </Button>
          <Button
            variant="outline"
            className="h-auto py-3 flex flex-col gap-1.5 text-xs font-medium border-red-300 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
            onClick={handleReportIssue}
          >
            <Flag className="h-5 w-5" />
            Report Issue
          </Button>
        </div>

        {/* Emergency Support */}
        <Card className="border-2 border-red-400 dark:border-red-700">
          <CardHeader className="pb-2 pt-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-600 shrink-0" />
              <CardTitle className="text-sm text-red-700 dark:text-red-400">Emergency Support</CardTitle>
            </div>
            <CardDescription>For urgent food relief or safety concerns</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 pb-3">
            <div className="flex items-center gap-3 p-2 bg-red-50 dark:bg-red-950/30 rounded-lg">
              <Phone className="h-4 w-4 text-red-600 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-red-700 dark:text-red-400">Emergency Helpline</p>
                <p className="text-xs text-muted-foreground">1800-MEAL-NOW (24/7)</p>
              </div>
              <Button
                size="sm"
                className="ml-auto bg-red-600 hover:bg-red-700 text-white text-xs h-7"
                onClick={() => alert("Calling emergency helpline...")}
              >
                Call
              </Button>
            </div>
            <div className="flex items-center gap-3 p-2 bg-red-50 dark:bg-red-950/30 rounded-lg">
              <Mail className="h-4 w-4 text-red-600 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-red-700 dark:text-red-400">Emergency Email</p>
                <p className="text-xs text-muted-foreground">emergency@sharemeal.org</p>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="ml-auto border-red-300 text-red-600 text-xs h-7"
                onClick={() => alert("Opening email client...")}
              >
                Email
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* FAQ */}
        <div className="space-y-2">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-primary" />
            Frequently Asked Questions
          </h2>
          {FAQ_ITEMS.map((item, i) => (
            <FaqItem key={i} q={item.q} a={item.a} />
          ))}
        </div>

        {/* NGO Usage Guide */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary" />
              NGO Usage Guide
            </CardTitle>
            <CardDescription>Step-by-step guide for NGOs managing donations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 pb-3">
            {NGO_GUIDE.map((item) => (
              <div key={item.step} className="flex gap-3 items-start">
                <div className="h-7 w-7 rounded-full bg-primary flex items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-primary-foreground">{item.step}</span>
                </div>
                <div>
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Contact Info */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">General Contact</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 pb-3">
            <div className="flex items-center gap-3 p-2 bg-muted rounded-lg">
              <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
              <div>
                <p className="text-xs font-medium">Support Email</p>
                <p className="text-xs text-muted-foreground">support@sharemeal.org</p>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="ml-auto text-xs h-7"
                onClick={() => alert("Opening email client...")}
              >
                Email
              </Button>
            </div>
            <div className="flex items-center gap-3 p-2 bg-muted rounded-lg">
              <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
              <div>
                <p className="text-xs font-medium">Phone Support</p>
                <p className="text-xs text-muted-foreground">Mon – Sat, 9am – 6pm</p>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="ml-auto text-xs h-7"
                onClick={() => alert("Calling support...")}
              >
                Call
              </Button>
            </div>
            <div className="mt-2 p-2 bg-muted/50 rounded text-xs text-muted-foreground text-center">
              App Version 1.0.0 · ShareMeal / FeastForward
            </div>
          </CardContent>
        </Card>

      </main>

      <MobileNav />
    </div>
  );
}
