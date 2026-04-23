import { useNavigate } from "@tanstack/react-router";
import {
  BookOpen,
  Calendar,
  Coins,
  MapPin,
  Search,
  ShoppingBag,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Skeleton } from "../components/ui/skeleton";
import { useAuth } from "../hooks/useAuth";
import {
  useGetAllEvents,
  useGetLeaderboard,
  useRsvpEvent,
  useSeedSampleData,
} from "../hooks/useBackend";
import { cn } from "../lib/utils";
import type { Event, LeaderboardEntry } from "../types";

// ── Heatmap ──────────────────────────────────────────────────────────────────

type Density = "low" | "medium" | "high";
interface Zone {
  name: string;
  density: Density;
}

function generateZones(): Zone[] {
  const zones = [
    { name: "Library", base: 0.6 },
    { name: "Canteen", base: 0.85 },
    { name: "Sports Complex", base: 0.4 },
    { name: "Main Hall", base: 0.7 },
    { name: "Labs", base: 0.55 },
    { name: "Dorms", base: 0.5 },
    { name: "Market", base: 0.75 },
    { name: "Auditorium", base: 0.3 },
  ];
  return zones.map((z) => {
    const val = Math.min(1, Math.max(0, z.base + (Math.random() - 0.5) * 0.3));
    const density: Density =
      val > 0.66 ? "high" : val > 0.33 ? "medium" : "low";
    return { name: z.name, density };
  });
}

const DENSITY_CONFIG: Record<
  Density,
  { bg: string; label: string; dot: string }
> = {
  low: {
    bg: "bg-emerald-500/20 border-emerald-500/30 text-emerald-700 dark:text-emerald-400",
    label: "Low",
    dot: "bg-emerald-500",
  },
  medium: {
    bg: "bg-amber-400/20 border-amber-400/30 text-amber-700 dark:text-amber-400",
    label: "Medium",
    dot: "bg-amber-400",
  },
  high: {
    bg: "bg-red-500/20 border-red-500/30 text-red-700 dark:text-red-400",
    label: "High",
    dot: "bg-red-500",
  },
};

function HeatmapWidget() {
  const [zones, setZones] = useState<Zone[]>(() => generateZones());

  useEffect(() => {
    const id = setInterval(() => setZones(generateZones()), 8000);
    return () => clearInterval(id);
  }, []);

  return (
    <section data-ocid="home.heatmap_section" className="px-4 pb-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-display font-semibold text-base text-foreground">
          Campus Activity
        </h2>
        <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
          Live Sim
        </span>
      </div>
      <Card className="overflow-hidden">
        <CardContent className="p-3">
          <div className="grid grid-cols-4 gap-1.5 mb-3">
            {zones.map((zone) => (
              <div
                key={zone.name}
                className={cn(
                  "rounded-lg border px-1.5 py-2 text-center transition-smooth",
                  DENSITY_CONFIG[zone.density].bg,
                )}
              >
                <div className="text-[10px] font-medium leading-tight line-clamp-2">
                  {zone.name}
                </div>
              </div>
            ))}
          </div>
          {/* Legend */}
          <div className="flex items-center justify-center gap-4 pt-1 border-t border-border">
            {(["low", "medium", "high"] as Density[]).map((d) => (
              <div key={d} className="flex items-center gap-1">
                <span
                  className={cn("w-2 h-2 rounded-full", DENSITY_CONFIG[d].dot)}
                />
                <span className="text-[10px] text-muted-foreground">
                  {DENSITY_CONFIG[d].label}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

// ── Event Card ────────────────────────────────────────────────────────────────

function EventCard({
  event,
  onRsvp,
}: { event: Event; onRsvp: (id: string) => void }) {
  const dateStr = event.date;
  const attendees = Number(event.attendeeCount);

  return (
    <Card className="card-hover flex-shrink-0 w-64 overflow-hidden">
      <div className="h-2 gradient-primary" />
      <CardContent className="p-3 flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display font-semibold text-sm text-foreground line-clamp-2 flex-1">
            {event.title}
          </h3>
          <Badge
            variant="outline"
            className="text-[9px] shrink-0 border-primary/30 text-primary"
          >
            {event.eventType ? String(event.eventType).toLowerCase() : "event"}
          </Badge>
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar size={11} className="shrink-0" />
            <span className="truncate">
              {dateStr} {event.time}
            </span>
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin size={11} className="shrink-0" />
            <span className="truncate">{event.location}</span>
          </div>
        </div>
        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] text-muted-foreground">
            {attendees} attending
          </span>
          <Button
            size="sm"
            variant="default"
            className="h-6 text-[11px] px-2"
            onClick={() => onRsvp(event.id)}
            data-ocid="home.event_rsvp_button"
          >
            RSVP +5 ADG
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ── Leaderboard Row ───────────────────────────────────────────────────────────

const RANK_STYLES = [
  "text-yellow-500 font-bold",
  "text-slate-400 font-bold",
  "text-amber-600 font-bold",
];

function LeaderboardRow({
  entry,
  rank,
}: { entry: LeaderboardEntry; rank: number }) {
  const rankStyle = rank <= 3 ? RANK_STYLES[rank - 1] : "text-muted-foreground";

  return (
    <div
      className="flex items-center gap-3 py-2 border-b border-border last:border-0"
      data-ocid={`home.leaderboard_item.${rank}`}
    >
      <span className={cn("text-sm w-5 text-center shrink-0", rankStyle)}>
        {rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : rank}
      </span>
      <span className="flex-1 text-sm text-foreground font-medium truncate">
        {entry.name}
      </span>
      <span className="flex items-center gap-1 text-xs font-semibold text-accent">
        <Coins size={12} className="text-accent" />
        {Number(entry.coinBalance).toLocaleString()}
      </span>
    </div>
  );
}

// ── Quick Nav Cards ───────────────────────────────────────────────────────────

interface QuickNavItem {
  title: string;
  description: string;
  icon: React.ElementType;
  href: string;
  ocid: string;
  searchParams?: Record<string, string>;
}

const QUICK_NAV: QuickNavItem[] = [
  {
    title: "Marketplace",
    description: "Buy, sell & trade on campus",
    icon: ShoppingBag,
    href: "/marketplace",
    ocid: "home.quicknav_marketplace",
  },
  {
    title: "Events",
    description: "Discover & RSVP to events",
    icon: Calendar,
    href: "/events",
    ocid: "home.quicknav_events",
  },
  {
    title: "Find Teammates",
    description: "Ping-Me for clubs & projects",
    icon: Users,
    href: "/community",
    ocid: "home.quicknav_community",
  },
  {
    title: "Library",
    description: "Browse & reserve books",
    icon: BookOpen,
    href: "/marketplace",
    ocid: "home.quicknav_library",
    searchParams: { tab: "books" },
  },
];

// ── Home Page ─────────────────────────────────────────────────────────────────

export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  const { data: events = [], isLoading: eventsLoading } = useGetAllEvents();
  const { data: leaderboard = [], isLoading: leaderboardLoading } =
    useGetLeaderboard();
  const rsvpMutation = useRsvpEvent();
  const seedMutation = useSeedSampleData();
  const seedMutate = seedMutation.mutate;

  // Seed sample data if no events exist after load
  useEffect(() => {
    if (!eventsLoading && events.length === 0) {
      seedMutate();
    }
  }, [eventsLoading, events.length, seedMutate]);

  const topEvents = useMemo(
    () =>
      [...events]
        .sort((a, b) => Number(b.attendeeCount) - Number(a.attendeeCount))
        .slice(0, 3),
    [events],
  );

  const topLeaderboard = useMemo(() => leaderboard.slice(0, 5), [leaderboard]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    void navigate({
      to: "/marketplace",
      search: { search: searchQuery.trim() } as Record<string, string>,
    });
  }

  function handleRsvp(eventId: string) {
    rsvpMutation.mutate(eventId, {
      onSuccess: () => {
        toast.success("RSVP confirmed!", {
          description: "+5 ADG Coins earned! 🪙",
        });
      },
      onError: () => {
        toast.error("Couldn't RSVP. Already registered?");
      },
    });
  }

  return (
    <div data-ocid="home.page" className="flex flex-col gap-0 pb-4">
      {/* ── Hero / Greeting ──────────────────────────────────────────────── */}
      <section
        data-ocid="home.hero_section"
        className="relative px-4 pt-5 pb-6 gradient-primary overflow-hidden"
      >
        {/* Decorative orbs */}
        <div className="pointer-events-none absolute -top-8 -right-8 w-36 h-36 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute bottom-0 left-4 w-24 h-24 rounded-full bg-accent/20 blur-xl" />

        <div className="relative z-10 space-y-3">
          <div>
            <p className="text-primary-foreground/70 text-xs font-medium uppercase tracking-widest mb-0.5">
              Campus Ventures
            </p>
            <h1 className="font-display font-bold text-xl text-primary-foreground leading-snug">
              {user?.name
                ? `Welcome back, ${user.name.split(" ")[0]}! 👋`
                : "Welcome to Campus Ventures! 👋"}
            </h1>
            {user && (
              <div className="flex items-center gap-1 mt-1">
                <Coins size={13} className="text-accent" />
                <span className="text-xs text-accent font-semibold">
                  {Number(user.coinBalance).toLocaleString()} ADG Coins
                </span>
              </div>
            )}
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                ref={searchRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search events, listings, people..."
                className="w-full h-9 pl-9 pr-3 rounded-xl bg-white/15 backdrop-blur-sm text-primary-foreground placeholder:text-primary-foreground/50 text-sm border border-white/20 focus:outline-none focus:ring-2 focus:ring-white/30 transition-smooth"
                data-ocid="home.search_input"
              />
            </div>
            <Button
              type="submit"
              size="sm"
              variant="secondary"
              className="h-9 px-3 shrink-0"
              data-ocid="home.search_submit_button"
            >
              Go
            </Button>
          </form>
        </div>
      </section>

      {/* ── Quick Navigation ─────────────────────────────────────────────── */}
      <section data-ocid="home.quicknav_section" className="px-4 pt-5 pb-2">
        <h2 className="font-display font-semibold text-base text-foreground mb-3">
          Quick Access
        </h2>
        <div className="grid grid-cols-2 gap-2.5">
          {QUICK_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.title}
                type="button"
                onClick={() =>
                  void navigate({
                    to: item.href as "/",
                    ...(item.searchParams
                      ? { search: item.searchParams as Record<string, string> }
                      : {}),
                  })
                }
                className="card-hover text-left rounded-xl border border-border bg-card p-3 flex flex-col gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                data-ocid={item.ocid}
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Icon size={16} className="text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-foreground">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-muted-foreground leading-tight mt-0.5">
                    {item.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ── Trending Events ──────────────────────────────────────────────── */}
      <section data-ocid="home.events_section" className="pt-5 pb-2">
        <div className="flex items-center justify-between px-4 mb-3">
          <h2 className="font-display font-semibold text-base text-foreground">
            Trending Events
          </h2>
          <button
            type="button"
            onClick={() => void navigate({ to: "/events" })}
            className="text-xs text-primary font-medium hover:underline transition-smooth"
            data-ocid="home.events_viewall_link"
          >
            View all →
          </button>
        </div>

        {eventsLoading ? (
          <div className="flex gap-3 px-4 overflow-x-auto pb-2 scrollbar-hide">
            {[1, 2, 3].map((i) => (
              <Skeleton
                key={i}
                className="w-64 h-36 flex-shrink-0 rounded-xl"
              />
            ))}
          </div>
        ) : topEvents.length === 0 ? (
          <div
            data-ocid="home.events_empty_state"
            className="mx-4 rounded-xl border border-border bg-muted/30 py-8 text-center"
          >
            <Calendar
              size={28}
              className="mx-auto text-muted-foreground mb-2"
            />
            <p className="text-sm text-muted-foreground">
              No events yet — check back soon!
            </p>
          </div>
        ) : (
          <div className="flex gap-3 px-4 overflow-x-auto pb-2 snap-x scrollbar-hide">
            {topEvents.map((event) => (
              <div key={event.id} className="snap-start">
                <EventCard event={event} onRsvp={handleRsvp} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── Leaderboard Preview ──────────────────────────────────────────── */}
      <section data-ocid="home.leaderboard_section" className="px-4 pt-5 pb-2">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display font-semibold text-base text-foreground">
            Top Students
          </h2>
          <button
            type="button"
            onClick={() => void navigate({ to: "/dashboard" })}
            className="text-xs text-primary font-medium hover:underline transition-smooth"
            data-ocid="home.leaderboard_viewall_link"
          >
            Full leaderboard →
          </button>
        </div>
        <Card>
          <CardContent className="p-3">
            {leaderboardLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-8 w-full" />
                ))}
              </div>
            ) : topLeaderboard.length === 0 ? (
              <div
                data-ocid="home.leaderboard_empty_state"
                className="py-6 text-center"
              >
                <Coins
                  size={24}
                  className="mx-auto text-muted-foreground mb-2"
                />
                <p className="text-sm text-muted-foreground">No rankings yet</p>
              </div>
            ) : (
              topLeaderboard.map((entry, idx) => (
                <LeaderboardRow
                  key={entry.userId?.toString() ?? idx}
                  entry={entry}
                  rank={idx + 1}
                />
              ))
            )}
          </CardContent>
        </Card>
      </section>

      {/* ── Campus Heatmap ───────────────────────────────────────────────── */}
      <div className="pt-3">
        <HeatmapWidget />
      </div>
    </div>
  );
}
