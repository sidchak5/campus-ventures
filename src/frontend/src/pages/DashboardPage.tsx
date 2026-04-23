import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Coins,
  Crown,
  Medal,
  MessageCircle,
  Package,
  ShoppingCart,
  Star,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { CoinBadge } from "../components/CoinBadge";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Skeleton } from "../components/ui/skeleton";
import { useAuth } from "../hooks/useAuth";
import {
  useGetAllBooks,
  useGetAllEvents,
  useGetLeaderboard,
  useGetUserCoinTxs,
  useGetUserMatches,
  useGetUserOrders,
  useGetUserRsvps,
  useReturnBook,
} from "../hooks/useBackend";
import { cn, formatCoins } from "../lib/utils";
import type { UserId } from "../types";
import {
  BookAvailability,
  CoinAction,
  MatchStatus,
  OrderStatus,
} from "../types";

// ── Helpers ──────────────────────────────────────────────────────────────────

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

// ── Widget shell ──────────────────────────────────────────────────────────────

function WidgetCard({
  children,
  className,
  accentClass,
}: {
  children: React.ReactNode;
  className?: string;
  accentClass?: string;
}) {
  return (
    <Card
      className={cn(
        "relative overflow-hidden border-border bg-card rounded-2xl shadow-sm",
        className,
      )}
    >
      {accentClass && (
        <div
          className={cn(
            "absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl",
            accentClass,
          )}
        />
      )}
      <div className="pl-4 pr-4 py-4">{children}</div>
    </Card>
  );
}

function WidgetHeader({
  icon: Icon,
  title,
  iconClass,
  children,
}: {
  icon: React.ElementType;
  title: string;
  iconClass?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2">
        <div
          className={cn(
            "w-7 h-7 rounded-lg flex items-center justify-center",
            iconClass ?? "bg-primary/15",
          )}
        >
          <Icon
            size={14}
            className={cn(iconClass ? "text-white" : "text-primary")}
          />
        </div>
        <h2 className="font-display font-semibold text-sm text-foreground">
          {title}
        </h2>
      </div>
      {children}
    </div>
  );
}

function EmptyState({
  message,
  icon: Icon,
}: { message: string; icon: React.ElementType }) {
  return (
    <div className="flex flex-col items-center gap-2 py-6 text-center">
      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
        <Icon size={18} className="text-muted-foreground" />
      </div>
      <p className="text-muted-foreground text-xs">{message}</p>
    </div>
  );
}

// ── 1. ADG Coins Widget ───────────────────────────────────────────────────────

function CoinsWidget(_props: { principal: string | null }) {
  const { user, triggerDailyLogin } = useAuth();
  const userId = user?.id as UserId | undefined;
  const { data: txs = [], isLoading } = useGetUserCoinTxs(userId as UserId);
  const [claiming, setClaiming] = useState(false);

  const loginTxs = txs.filter((t) => t.action === CoinAction.login);
  const streak = loginTxs.length;
  const lastLoginTx = loginTxs[loginTxs.length - 1];
  const alreadyClaimedToday = lastLoginTx
    ? new Date(Number(lastLoginTx.timestamp) / 1_000_000)
        .toISOString()
        .slice(0, 10) === todayStr()
    : false;

  const last5 = [...txs].reverse().slice(0, 5);

  async function handleClaim() {
    if (claiming || alreadyClaimedToday) return;
    setClaiming(true);
    try {
      await triggerDailyLogin();
      toast.success("Daily login bonus claimed! +2 ADG Coins 🎉", {
        data_ocid: "coins.success_state",
      } as never);
    } catch {
      toast.error("Failed to claim. Try again.");
    } finally {
      setClaiming(false);
    }
  }

  const actionLabels: Record<string, string> = {
    login: "Daily Login",
    rsvp: "Event RSVP",
    attend: "Attended Event",
    order: "Order Placed",
    bookReserve: "Book Reserved",
    bookReturn: "Book Returned",
    match: "New Match",
    sale: "Item Sold",
    lostFound: "Lost & Found",
    message: "Message Sent",
  };

  return (
    <Card
      className="col-span-full overflow-hidden border-border rounded-2xl shadow-sm"
      data-ocid="coins.widget"
    >
      <div className="p-4 coins-widget-bg">
        {/* Top row */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-xl bg-accent/25 flex items-center justify-center">
                <Coins size={16} className="text-accent" />
              </div>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                ADG Coins
              </span>
            </div>
            <div className="flex items-end gap-2">
              <span className="text-4xl font-display font-bold text-foreground leading-none">
                {user ? formatCoins(user.coinBalance) : "–"}
              </span>
              <span className="text-sm text-accent font-semibold mb-0.5">
                ADG
              </span>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
              <Zap size={12} className="text-accent" />
              <span>Login Streak</span>
            </div>
            <span className="text-2xl font-display font-bold text-accent">
              {streak}
            </span>
            <span className="text-xs text-muted-foreground"> days</span>
          </div>
        </div>

        {/* Claim button */}
        <Button
          className={cn(
            "w-full h-9 text-sm font-semibold transition-smooth",
            alreadyClaimedToday
              ? "bg-muted text-muted-foreground cursor-not-allowed"
              : "bg-accent text-accent-foreground hover:bg-accent/90",
          )}
          disabled={alreadyClaimedToday || claiming}
          onClick={() => void handleClaim()}
          data-ocid="coins.claim_button"
        >
          {alreadyClaimedToday
            ? "✓ Claimed today"
            : claiming
              ? "Claiming…"
              : "Claim Daily Login (+2 coins)"}
        </Button>
      </div>

      {/* TX history */}
      <div className="px-4 pb-4 pt-3">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
          Recent Transactions
        </p>
        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-7 rounded-lg" />
            ))}
          </div>
        ) : last5.length === 0 ? (
          <p
            className="text-xs text-muted-foreground text-center py-3"
            data-ocid="coins.empty_state"
          >
            No transactions yet
          </p>
        ) : (
          <ul className="space-y-1.5">
            {last5.map((tx, i) => (
              <li
                key={tx.id}
                className="flex items-center justify-between bg-muted/50 rounded-lg px-3 py-1.5"
                data-ocid={`coins.item.${i + 1}`}
              >
                <span className="text-xs text-foreground">
                  {actionLabels[tx.action] ?? tx.action}
                </span>
                <span className="text-xs font-bold text-accent">
                  +{tx.amount.toString()} ADG
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}

// ── 2. Leaderboard Rank Widget ────────────────────────────────────────────────

const medalColors = [
  { bg: "bg-yellow-400/20", text: "text-yellow-500", icon: Crown },
  { bg: "bg-zinc-300/20", text: "text-zinc-400", icon: Medal },
  { bg: "bg-orange-400/20", text: "text-orange-500", icon: Star },
];

function LeaderboardWidget({ principal }: { principal: string | null }) {
  const { data: lb = [], isLoading } = useGetLeaderboard();
  const [showAll, setShowAll] = useState(false);

  const myEntry = lb.find((e) => e.userId.toString() === principal);
  const top3 = lb.slice(0, 3);
  const displayList = showAll ? lb : lb.slice(0, 8);

  return (
    <WidgetCard
      accentClass="bg-primary"
      data-ocid="leaderboard.widget"
      className="col-span-full"
    >
      <WidgetHeader icon={Trophy} title="Leaderboard" iconClass="bg-primary">
        {myEntry && (
          <Badge className="bg-primary/15 text-primary border-none text-xs font-semibold">
            Rank #{myEntry.rank.toString()}
          </Badge>
        )}
      </WidgetHeader>

      {/* Top 3 podium */}
      {isLoading ? (
        <div className="space-y-2 mb-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-10 rounded-lg" />
          ))}
        </div>
      ) : top3.length === 0 ? (
        <EmptyState message="No leaderboard data yet" icon={Trophy} />
      ) : (
        <div className="grid grid-cols-3 gap-2 mb-4">
          {top3.map((entry, idx) => {
            const m = medalColors[idx];
            const MIcon = m.icon;
            return (
              <div
                key={entry.userId.toString()}
                className={cn(
                  "flex flex-col items-center p-2 rounded-xl",
                  m.bg,
                )}
                data-ocid={`leaderboard.item.${idx + 1}`}
              >
                <MIcon size={14} className={cn("mb-1", m.text)} />
                <div
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white gradient-primary mb-1",
                  )}
                >
                  {getInitials(entry.name)}
                </div>
                <p className="text-[10px] font-semibold text-foreground text-center truncate w-full">
                  {entry.name}
                </p>
                <p className={cn("text-[10px] font-bold", m.text)}>
                  {formatCoins(entry.coinBalance)}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Full table */}
      {!isLoading && lb.length > 0 && (
        <>
          <div className="space-y-1">
            {displayList.map((entry, idx) => {
              const isMe = entry.userId.toString() === principal;
              return (
                <div
                  key={entry.userId.toString()}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-lg text-xs transition-smooth",
                    isMe
                      ? "bg-primary/10 border border-primary/25"
                      : "bg-muted/40 hover:bg-muted/70",
                  )}
                  data-ocid={`leaderboard.row.${idx + 1}`}
                >
                  <span className="w-5 text-center font-bold text-muted-foreground">
                    #{entry.rank.toString()}
                  </span>
                  <div className="w-7 h-7 rounded-full gradient-primary flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0">
                    {getInitials(entry.name)}
                  </div>
                  <span
                    className={cn(
                      "flex-1 font-medium truncate",
                      isMe && "text-primary",
                    )}
                  >
                    {entry.name}
                  </span>
                  <CoinBadge
                    balance={entry.coinBalance}
                    size="sm"
                    showLabel={false}
                  />
                </div>
              );
            })}
          </div>
          {lb.length > 8 && (
            <Button
              variant="ghost"
              size="sm"
              className="w-full mt-2 text-xs text-muted-foreground"
              onClick={() => setShowAll((s) => !s)}
              data-ocid="leaderboard.toggle_button"
            >
              {showAll ? "Show less" : `Show all ${lb.length} users`}
            </Button>
          )}
        </>
      )}
    </WidgetCard>
  );
}

// ── 3. Upcoming Events Widget ─────────────────────────────────────────────────

function EventsWidget({ userId }: { userId: UserId | undefined }) {
  const { data: rsvpdEvents = [], isLoading } = useGetUserRsvps(
    userId as UserId,
  );
  const now = Date.now();
  const upcoming = [...rsvpdEvents]
    .filter((e) => new Date(`${e.date}T${e.time ?? "00:00"}`).getTime() >= now)
    .sort(
      (a, b) =>
        new Date(`${a.date}T${a.time}`).getTime() -
        new Date(`${b.date}T${b.time}`).getTime(),
    )
    .slice(0, 3);

  return (
    <WidgetCard accentClass="bg-chart-1" data-ocid="events.widget">
      <WidgetHeader icon={Zap} title="My Events" iconClass="bg-chart-1">
        <Link
          to="/events"
          className="text-xs text-primary flex items-center gap-0.5 font-medium hover:underline"
          data-ocid="events.browse_link"
        >
          Browse <ArrowRight size={11} />
        </Link>
      </WidgetHeader>

      {isLoading ? (
        <div className="space-y-2">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-14 rounded-lg" />
          ))}
        </div>
      ) : upcoming.length === 0 ? (
        <div data-ocid="events.empty_state">
          <EmptyState message="No upcoming RSVP'd events" icon={Zap} />
          <Link to="/events">
            <Button
              variant="outline"
              size="sm"
              className="w-full text-xs mt-2"
              data-ocid="events.browse_button"
            >
              Find Events
            </Button>
          </Link>
        </div>
      ) : (
        <ul className="space-y-2">
          {upcoming.map((event, i) => (
            <li
              key={event.id}
              className="bg-muted/40 rounded-lg px-3 py-2.5"
              data-ocid={`events.item.${i + 1}`}
            >
              <p className="text-xs font-semibold text-foreground truncate">
                {event.title}
              </p>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                {event.date} · {event.time} · {event.location}
              </p>
            </li>
          ))}
        </ul>
      )}
    </WidgetCard>
  );
}

// ── 4. Active Orders Widget ───────────────────────────────────────────────────

const statusConfig: Record<string, { label: string; className: string }> = {
  pending: {
    label: "Pending",
    className: "bg-yellow-400/20 text-yellow-600 border-yellow-400/30",
  },
  preparing: {
    label: "Preparing",
    className: "bg-blue-400/20 text-blue-500 border-blue-400/30",
  },
  ready: {
    label: "Ready",
    className: "bg-green-400/20 text-green-600 border-green-400/30",
  },
  completed: {
    label: "Completed",
    className: "bg-muted text-muted-foreground border-border",
  },
};

function OrdersWidget() {
  const { data: allOrders = [], isLoading } = useGetUserOrders();
  const active = allOrders
    .filter((o) => o.status !== OrderStatus.completed)
    .slice(0, 4);

  return (
    <WidgetCard accentClass="bg-chart-4" data-ocid="orders.widget">
      <WidgetHeader
        icon={ShoppingCart}
        title="Active Orders"
        iconClass="bg-chart-4"
      >
        {allOrders.length > 0 && (
          <Badge className="bg-muted text-muted-foreground border-none text-xs">
            {active.length} active
          </Badge>
        )}
      </WidgetHeader>

      {isLoading ? (
        <div className="space-y-2">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-12 rounded-lg" />
          ))}
        </div>
      ) : active.length === 0 ? (
        <div data-ocid="orders.empty_state">
          <EmptyState message="No active orders" icon={ShoppingCart} />
        </div>
      ) : (
        <ul className="space-y-2">
          {active.map((order, i) => {
            const sc = statusConfig[order.status] ?? statusConfig.pending;
            const itemCount = order.items.reduce(
              (acc, it) => acc + Number(it.quantity),
              0,
            );
            return (
              <li
                key={order.id}
                className="bg-muted/40 rounded-lg px-3 py-2.5 flex items-center justify-between gap-2"
                data-ocid={`orders.item.${i + 1}`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground font-mono truncate">
                    #{order.id.slice(-6).toUpperCase()}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {itemCount} item{itemCount !== 1 ? "s" : ""} · {order.total}{" "}
                    ADG
                  </p>
                </div>
                <Badge
                  className={cn(
                    "text-[10px] border flex-shrink-0",
                    sc.className,
                  )}
                >
                  {sc.label}
                </Badge>
              </li>
            );
          })}
        </ul>
      )}
    </WidgetCard>
  );
}

// ── 5. Ping-Me Matches Widget ─────────────────────────────────────────────────

function MatchesWidget({ principal }: { principal: string | null }) {
  const { data: matches = [], isLoading } = useGetUserMatches();
  const accepted = matches
    .filter((m) => m.status === MatchStatus.accepted)
    .slice(0, 3);
  const pendingCount = matches.filter(
    (m) => m.status === MatchStatus.pending,
  ).length;

  return (
    <WidgetCard accentClass="bg-secondary" data-ocid="matches.widget">
      <WidgetHeader
        icon={Users}
        title="Ping-Me Matches"
        iconClass="bg-secondary"
      >
        {pendingCount > 0 && (
          <Badge className="bg-primary/15 text-primary border-none text-xs">
            {pendingCount} pending
          </Badge>
        )}
      </WidgetHeader>

      {isLoading ? (
        <div className="space-y-2">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-12 rounded-lg" />
          ))}
        </div>
      ) : accepted.length === 0 ? (
        <div data-ocid="matches.empty_state">
          <EmptyState message="No matches yet" icon={Users} />
          <Link to="/community">
            <Button
              variant="outline"
              size="sm"
              className="w-full text-xs mt-2"
              data-ocid="matches.find_button"
            >
              Find Teammates
            </Button>
          </Link>
        </div>
      ) : (
        <>
          <ul className="space-y-2 mb-2">
            {accepted.map((match, i) => {
              const partnerId =
                match.userId1.toString() === principal
                  ? match.userId2.toString()
                  : match.userId1.toString();
              const initials = partnerId.slice(0, 2).toUpperCase();
              return (
                <li
                  key={match.id}
                  className="flex items-center gap-3 bg-muted/40 rounded-lg px-3 py-2"
                  data-ocid={`matches.item.${i + 1}`}
                >
                  <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                    {initials}
                  </div>
                  <span className="flex-1 text-xs text-foreground font-medium truncate">
                    {partnerId.slice(0, 8)}…
                  </span>
                  <Link to="/community">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-[10px] h-6 px-2 text-primary"
                      data-ocid={`matches.chat_button.${i + 1}`}
                    >
                      <MessageCircle size={10} className="mr-1" />
                      Chat
                    </Button>
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link to="/community" className="block">
            <Button
              variant="outline"
              size="sm"
              className="w-full text-xs"
              data-ocid="matches.browse_link"
            >
              <Users size={11} className="mr-1.5" />
              Find Teammates →
            </Button>
          </Link>
        </>
      )}
    </WidgetCard>
  );
}

// ── 6. Library Hub Widget ─────────────────────────────────────────────────────

function LibraryWidget({ principal }: { principal: string | null }) {
  const { data: allBooks = [], isLoading } = useGetAllBooks();
  const returnBook = useReturnBook();

  const myBooks = allBooks.filter(
    (b) => b.reservedBy && b.reservedBy.toString() === principal,
  );
  const availableCount = allBooks.filter(
    (b) => b.availability === BookAvailability.available,
  ).length;

  async function handleReturn(bookId: string, title: string) {
    try {
      await returnBook.mutateAsync(bookId);
      toast.success(`"${title}" returned! +1 ADG Coin 📚`);
    } catch {
      toast.error("Failed to return book.");
    }
  }

  return (
    <WidgetCard accentClass="bg-chart-3" data-ocid="library.widget">
      <WidgetHeader icon={BookOpen} title="Library Hub" iconClass="bg-chart-3">
        <div className="flex items-center gap-1.5">
          <Badge className="bg-muted text-muted-foreground border-none text-xs">
            {availableCount} available
          </Badge>
          <Link
            to="/marketplace"
            className="text-xs text-primary flex items-center gap-0.5 font-medium hover:underline"
            data-ocid="library.browse_link"
          >
            Browse <ArrowRight size={11} />
          </Link>
        </div>
      </WidgetHeader>

      {isLoading ? (
        <div className="space-y-2">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-12 rounded-lg" />
          ))}
        </div>
      ) : myBooks.length === 0 ? (
        <div data-ocid="library.empty_state">
          <EmptyState message="No reserved books" icon={BookOpen} />
          <Link to="/marketplace">
            <Button
              variant="outline"
              size="sm"
              className="w-full text-xs mt-2"
              data-ocid="library.browse_button"
            >
              Browse Library
            </Button>
          </Link>
        </div>
      ) : (
        <ul className="space-y-2">
          {myBooks.map((book, i) => (
            <li
              key={book.id}
              className="bg-muted/40 rounded-lg px-3 py-2.5 flex items-start justify-between gap-2"
              data-ocid={`library.item.${i + 1}`}
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-foreground truncate">
                  {book.title}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {book.author}
                </p>
                {book.dueDate && (
                  <p className="text-[10px] text-destructive/80 font-medium">
                    Due: {book.dueDate}
                  </p>
                )}
              </div>
              <Button
                size="sm"
                variant="outline"
                className="text-[10px] h-7 px-2 flex-shrink-0 text-destructive border-destructive/30 hover:bg-destructive/10"
                disabled={returnBook.isPending}
                onClick={() => void handleReturn(book.id, book.title)}
                data-ocid={`library.return_button.${i + 1}`}
              >
                Return
              </Button>
            </li>
          ))}
        </ul>
      )}
    </WidgetCard>
  );
}

// ── Dashboard Page ────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { user, principal } = useAuth();
  const userId = user?.id as UserId | undefined;

  return (
    <div className="px-4 pt-5 pb-6 space-y-4" data-ocid="dashboard.page">
      {/* Page title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-xl font-bold text-foreground leading-tight">
            Dashboard
          </h1>
          {user && (
            <p className="text-xs text-muted-foreground mt-0.5">
              Welcome back,{" "}
              <span className="text-foreground font-medium">{user.name}</span>
            </p>
          )}
        </div>
        {user && <CoinBadge balance={user.coinBalance} size="md" />}
      </div>

      {/* Widgets grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Full-width: Coins */}
        <CoinsWidget principal={principal} />

        {/* Full-width: Leaderboard */}
        <LeaderboardWidget principal={principal} />

        {/* Half-width pair */}
        <EventsWidget userId={userId} />
        <OrdersWidget />

        {/* Half-width pair */}
        <MatchesWidget principal={principal} />
        <LibraryWidget principal={principal} />
      </div>
    </div>
  );
}
