import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  CalendarDays,
  Home,
  LayoutDashboard,
  ShoppingBag,
  User,
  Users,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useNotifications } from "../hooks/useNotifications";
import { cn } from "../lib/utils";
import type { TabRoute } from "../types";
import { ChatbotWidget } from "./ChatbotWidget";
import { CoinBadge } from "./CoinBadge";
import { NotificationCenter } from "./NotificationCenter";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";

const TABS: { label: string; href: TabRoute; icon: React.ElementType }[] = [
  { label: "Home", href: "/home", icon: Home },
  { label: "Market", href: "/marketplace", icon: ShoppingBag },
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Community", href: "/community", icon: Users },
  { label: "Events", href: "/events", icon: CalendarDays },
  { label: "Profile", href: "/profile", icon: User },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { unreadCount } = useNotifications();
  const [notifOpen, setNotifOpen] = useState(false);
  const router = useRouterState();
  const currentPath = router.location.pathname;

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-border shadow-xs">
        <div className="flex items-center justify-between px-4 h-14 max-w-2xl mx-auto w-full">
          {/* Brand */}
          <Link
            to="/home"
            className="flex items-center gap-2 transition-smooth hover:opacity-80"
          >
            <div className="w-7 h-7 rounded-lg gradient-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-xs">
                CV
              </span>
            </div>
            <span className="font-display font-bold text-foreground text-base tracking-tight">
              Campus Ventures
            </span>
          </Link>

          {/* Right: coins + bell + avatar */}
          <div className="flex items-center gap-2">
            {user && (
              <CoinBadge
                balance={user.coinBalance}
                size="sm"
                showLabel={false}
              />
            )}
            <Button
              variant="ghost"
              size="icon"
              className="relative h-8 w-8"
              onClick={() => setNotifOpen(true)}
              aria-label="Notifications"
              data-ocid="header.notifications_button"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-destructive text-destructive-foreground text-[9px] font-bold flex items-center justify-center">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Button>
            <Link to="/profile">
              <Avatar className="h-8 w-8 border-2 border-primary/30 cursor-pointer">
                <AvatarFallback className="bg-primary/20 text-primary text-xs font-bold">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-20 max-w-2xl mx-auto w-full">{children}</main>

      {/* Bottom Tab Navigation */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border"
        data-ocid="nav.tab_bar"
      >
        <div className="flex items-center max-w-2xl mx-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              currentPath === tab.href ||
              (tab.href !== "/home" && currentPath.startsWith(tab.href));
            return (
              <Link
                key={tab.href}
                to={tab.href}
                className={cn(
                  "flex-1 flex flex-col items-center justify-center py-2 gap-0.5 transition-smooth",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
                data-ocid={`nav.${tab.label.toLowerCase()}_tab`}
              >
                <Icon
                  size={20}
                  className={cn("transition-smooth", isActive && "scale-110")}
                  strokeWidth={isActive ? 2.5 : 1.75}
                />
                <span
                  className={cn(
                    "text-[10px] font-medium",
                    isActive && "text-primary",
                  )}
                >
                  {tab.label}
                </span>
                {isActive && (
                  <span className="absolute bottom-0 w-8 h-0.5 rounded-full bg-primary" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Chatbot */}
      <ChatbotWidget />

      {/* Notification drawer */}
      <NotificationCenter open={notifOpen} onOpenChange={setNotifOpen} />
    </div>
  );
}

// Coin badge used in pages
export function PageCoinEarn({
  amount,
  label,
}: {
  amount: number;
  label: string;
}) {
  return (
    <span className="inline-flex items-center gap-1 text-xs text-accent font-semibold">
      +{amount}{" "}
      <Badge
        variant="outline"
        className="text-accent border-accent/30 text-[10px] py-0"
      >
        {label}
      </Badge>
    </span>
  );
}
